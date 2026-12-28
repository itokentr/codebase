import type { Browser, Page } from '@playwright/test';
import { chromium, expect } from '@playwright/test';
import {
  after,
  afterEach,
  before,
  beforeEach,
  describe,
  test,
} from '@repo/test';
import npx from 'libnpmexec';
import path from 'node:path';
import type { PreviewServer } from 'vite';
import { preview } from 'vite';

let browser: Browser;
let page: Page;
let server: PreviewServer;

before(async () => {
  const cwd = process.cwd();
  const appDir = path.join(import.meta.dirname, 'app');
  const libDir = path.join(import.meta.dirname, 'components');
  await npx({ args: ['vite', 'build', '-l', 'silent'], runPath: libDir });
  await npx({ args: ['vite', 'build', '-l', 'silent'], runPath: appDir });
  process.chdir(appDir);
  server = await preview({ logLevel: 'silent' });
  process.chdir(cwd);
  browser = await chromium.launch();
});

beforeEach(async () => {
  page = await browser.newPage();
  await page.goto('http://localhost:4173/');
});

after(async () => {
  await server.close();
  await browser.close();
});

afterEach(async () => {
  await page.close();
});

describe('defineConfig', () => {
  test('can render a custom element', async () => {
    await expect(page.locator('counter-button')).toContainText(
      '1st Hello Jack!',
    );
  });

  test('can interact with the element', async () => {
    await page.locator('counter-button').click();
    await expect(page.locator('counter-button')).toContainText(
      '2nd Hello Jack!',
    );
  });
});

describe('createChildrenSnippet', () => {
  type Host = HTMLElement & {
    content: boolean;
    footer: boolean;
    layout: 'aside' | 'box' | 'none' | 'root';
  };

  /** 子要素を持つカスタム要素をページに追加し、子要素が描画されるまで待つ */
  async function mount(children: string): Promise<void> {
    await page.evaluate((html) => {
      document.body.innerHTML =
        `<children-snippet id="target">${html}</children-snippet>`;
    }, children);
    await expectHtml(`<div class="box"><hr>${children}</div>`);
  }

  /** ブラウザ内でカスタム要素を操作し、直後 (同期的) の HTML を返す */
  async function run(fn: (host: Host) => void): Promise<string> {
    return await page.evaluate(`{
      const host = document.querySelector('#target');
      (${fn.toString()})(host);
      (${toHtml.toString()})(host);
    }`);
  }

  /** コメントノードとテンプレート由来の空白を除いた、カスタム要素の中の HTML */
  function toHtml(host: Element): string {
    return host.innerHTML.replaceAll(/<!--.*?-->/g, '').replaceAll(
      /\s*(<[^>]+>)\s*/g,
      '$1',
    ).trim();
  }

  async function expectHtml(
    expected: string,
    selector = '#target',
  ): Promise<void> {
    await expect.poll(
      async () => await page.locator(selector).evaluate(toHtml),
      { timeout: 2000 },
    ).toBe(expected);
  }

  describe('initial children', () => {
    test('text written in html', async () => {
      await expectHtml('<div class="box"><hr>hello</div>', '#parsed');
    });

    test('children existing before the element is initialized', async () => {
      await mount('<b>1</b>text<i>2</i>');
    });
  });

  describe('methods of the host', () => {
    test('appendChild and removeChild', async () => {
      await mount('<b>1</b>');
      const appended = await run((host) => {
        host.appendChild(document.createElement('i'));
      });
      expect(appended).toBe('<div class="box"><hr><b>1</b><i></i></div>');
      const removed = await run((host) => {
        host.removeChild(document.querySelector('i') as Node);
      });
      expect(removed).toBe('<div class="box"><hr><b>1</b></div>');
    });

    test('insertBefore', async () => {
      await mount('<b>1</b>');
      const html = await run((host) => {
        host.insertBefore(
          document.createElement('i'),
          document.querySelector('b'),
        );
        host.insertBefore(document.createElement('u'), null);
      });
      expect(html).toBe('<div class="box"><hr><i></i><b>1</b><u></u></div>');
    });

    test('replaceChild', async () => {
      await mount('<b>1</b><b>2</b>');
      const html = await run((host) => {
        host.replaceChild(
          document.createElement('i'),
          document.querySelector('b') as Node,
        );
      });
      expect(html).toBe('<div class="box"><hr><i></i><b>2</b></div>');
    });

    test('append and prepend', async () => {
      await mount('<b>1</b>');
      const html = await run((host) => {
        host.append(document.createElement('i'), 'last');
        host.prepend('first', document.createElement('u'));
      });
      expect(html).toBe(
        '<div class="box"><hr>first<u></u><b>1</b><i></i>last</div>',
      );
    });

    test('textContent', async () => {
      await mount('<b>1</b>');
      const replaced = await run((host) => {
        host.textContent = 'text';
      });
      expect(replaced).toBe('<div class="box"><hr>text</div>');
      const cleared = await run((host) => {
        host.textContent = null;
      });
      expect(cleared).toBe('<div class="box"><hr></div>');
    });

    test('insertAdjacentHTML with beforeend', async () => {
      await mount('<b>1</b>');
      await run((host) => {
        host.insertAdjacentHTML('beforeend', '<i>2</i>');
      });
      await expectHtml('<div class="box"><hr><b>1</b><i>2</i></div>');
    });

    test('throws if the node to be removed is not a child', async () => {
      await mount('<b>1</b>');
      const promise = run((host) => {
        host.removeChild(document.createElement('i'));
      });
      await expect(promise).rejects.toThrow('NotFoundError');
    });
  });

  describe('rerendering', () => {
    test('nodes rendered by the component itself are not treated as children', async () => {
      await mount('<b>1</b>');
      await run((host) => {
        host.footer = true;
      });
      await expectHtml('<div class="box"><hr><b>1</b></div><footer></footer>');
    });

    test('children are kept after toggling a wrapper element', async () => {
      await mount('<b>1</b><i>2</i>');
      await run((host) => {
        host.layout = 'none';
      });
      await expectHtml('');
      await run((host) => {
        host.layout = 'box';
      });
      await expectHtml('<div class="box"><hr><b>1</b><i>2</i></div>');
    });

    test('children are kept after toggling a block without wrapper elements', async () => {
      await mount('<b>1</b><i>2</i>');
      await run((host) => {
        host.content = false;
      });
      await expectHtml('<div class="box"></div>');
      await run((host) => {
        host.content = true;
      });
      await expectHtml('<div class="box"><hr><b>1</b><i>2</i></div>');
    });

    test('children are moved to another branch', async () => {
      await mount('<b>1</b><i>2</i>');
      await run((host) => {
        host.layout = 'aside';
      });
      await expectHtml('<aside><b>1</b><i>2</i></aside>');
      await run((host) => {
        host.layout = 'root';
      });
      await expectHtml('<hr><b>1</b><i>2</i>');
      await run((host) => {
        host.layout = 'box';
      });
      await expectHtml('<div class="box"><hr><b>1</b><i>2</i></div>');
    });

    test('children changed while hidden', async () => {
      await mount('<b>1</b><i>2</i>');
      await page.locator('#target').evaluate(async (element) => {
        const host = element as Host;
        const child = document.querySelector('b') as Node;
        host.content = false;
        await new Promise((resolve) => {
          setTimeout(resolve);
        });
        host.removeChild(child);
        host.appendChild(document.createElement('u'));
        host.content = true;
      });
      await expectHtml('<div class="box"><hr><i>2</i><u></u></div>');
    });

    test('children removed by the user do not come back', async () => {
      await mount('<b>1</b><i>2</i>');
      await run((host) => {
        document.querySelector('b')?.remove();
        host.content = false;
      });
      await expectHtml('<div class="box"></div>');
      await run((host) => {
        host.content = true;
      });
      await expectHtml('<div class="box"><hr><i>2</i></div>');
    });

    for (
      const [layout, prefix, suffix] of [
        ['box', '<div class="box"><hr>', '</div>'],
        ['root', '<hr>', ''],
      ] as const
    ) {
      test(`children are kept after reconnecting the host (${layout})`, async () => {
        await mount('<b>1</b><i>2</i>');
        await page.locator('#target').evaluate(async (element, value) => {
          const host = element as Host;
          const wait = async (): Promise<void> => {
            await new Promise((resolve) => {
              setTimeout(resolve);
            });
          };
          host.layout = value;
          await wait();
          host.remove();
          await wait();
          document.body.append(host);
        }, layout);
        await expectHtml(`${prefix}<b>1</b><i>2</i>${suffix}`);
        const html = await run((host) => {
          host.appendChild(document.createElement('u'));
        });
        expect(html).toBe(`${prefix}<b>1</b><i>2</i><u></u>${suffix}`);
      });
    }
  });

  test('callback receives added children only', async () => {
    await mount('<b>1</b>');
    await run((host) => {
      host.append('2', '3');
    });
    await run((host) => {
      host.removeChild(document.querySelector('b') as Node);
    });
    await expect(page.locator('#target')).toHaveAttribute(
      'data-added',
      '[box:1][box:2,3]',
    );
  });
});
