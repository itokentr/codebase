import type { Snippet } from 'svelte';
import { createRawSnippet, onMount } from 'svelte';

/**
 * `{ shadow: 'none' }` を指定したカスタム要素で､
 * 利用者が渡した子要素を任意の場所にレンダリングするためのスニペットを作成します｡
 * コンポーネントの初期化時に一度だけ呼び出してください。
 *
 * 子要素は複製されず、スニペットをレンダリングした場所へ移動します｡
 * 後から追加・削除される子要素にも対応するため、`host` の以下の API の挙動を変更します。
 *
 * - `append`, `appendChild`, `insertBefore`, `prepend`, `removeChild`, `replaceChild`
 * - `textContent` への代入
 *
 * 制約:
 *
 * - `host.childNodes` や `child.parentNode` など、DOM を読み取る API は実際の構造をそのまま返します。
 * - `innerHTML` への代入と `replaceChildren` には対応していません。コンポーネント自身の DOM も削除されます。
 * - スニペットは同時に 1 箇所にだけレンダリングできます。
 *
 * カスタム要素の内部にページの CSS を適用する必要がなければ､
 * この関数の代わりに Shadow DOM と `<slot>` を使用してください。
 *
 * @beta
 * @param callback 子要素がレンダリングされた後に呼び出されます。スニペットが再度レンダリングされた場合は､
 * すべての子要素を `added` として再度呼び出されます。
 * @example
 * ```svelte
 * <svelte:options customElement={{ shadow: 'none', tag: '...' }} />
 *
 * <script lang="ts">
 *   const children = createChildrenSnippet($host(), (host, parent, added) => {
 *     // ...
 *   });
 * </script>
 *
 * <div>
 *   {@render children()}
 * </div>
 * ```
 */
export function createChildrenSnippet(
  host: HTMLElement,
  callback?: (host: HTMLElement, parent: HTMLElement, added: Node[]) => void,
): Snippet {
  // `start` と `end` の間にあるノードを利用者の子要素とみなす。
  // レンダリングされていない間は、どこにも接続されていない DocumentFragment の中に置いておく。
  const start = document.createComment('');
  const end = document.createComment('');
  // この時点で `host` にあるのは利用者の子要素と、Svelte が末尾に追加した空のテキストノードのみ。
  document.createDocumentFragment().append(
    start,
    ...[...host.childNodes].slice(0, -1),
    end,
  );

  // コンポーネント自身の DOM は `boundary` より前に挿入されるため、後ろにあるノードは利用者の子要素だと判断できる。
  // また、HTML パーサーが Svelte のテキストノードに利用者のテキストを連結してしまうことも防ぐ。
  const boundary = document.createComment('');
  host.append(boundary);

  function getChildren(): Node[] {
    return getSiblingsBetween(start, end);
  }

  /**
   * `{#if}` ブロックなどが破棄されるとき、Svelte は teardown を呼び出す前にブロック内のノードを個別に
   * 取り除くことがある。その場合は子要素の並びが失われているので、削除の記録から復元する。
   */
  const removals = new MutationObserver(() => {});
  function restore(): void {
    const removed = removals.takeRecords().flatMap((
      record,
    ) => [...record.removedNodes]);
    if (!start.parentNode) {
      const nodes = removed.slice(
        removed.lastIndexOf(start),
        removed.lastIndexOf(end) + 1,
      );
      document.createDocumentFragment().append(...nodes);
    }
    removals.disconnect();
  }

  function observeRemovals(): void {
    if (end.parentNode) {
      removals.observe(end.parentNode, { childList: true });
    }
  }

  function notify(added: Node[]): void {
    const { parentElement: parent } = end;
    if (parent && added.length > 0) {
      callback?.(host, parent, added);
    }
  }

  /** `child` が利用者の子要素であれば実際の親を、そうでなければ `host` を返す */
  function getParentOf(child: Node): Node {
    const { parentNode: parent } = end;
    return parent && child.parentNode === parent ? parent : host;
  }

  const overrides = {
    append(...nodes: (Node | string)[]): void {
      const added = toNodes(nodes);
      end.before(...added);
      notify(added);
    },
    appendChild<T extends Node>(node: T): T {
      overrides.append(node);
      return node;
    },
    insertBefore<T extends Node>(node: T, child: Node | null): T {
      if (!child) {
        return overrides.appendChild(node);
      }
      const added = toNodes([node]);
      Node.prototype.insertBefore.call(getParentOf(child), node, child);
      notify(added);
      return node;
    },
    prepend(...nodes: (Node | string)[]): void {
      const added = toNodes(nodes);
      start.after(...added);
      notify(added);
    },
    removeChild<T extends Node>(child: T): T {
      Node.prototype.removeChild.call(getParentOf(child), child);
      return child;
    },
    replaceChild<T extends Node>(node: Node, child: T): T {
      const added = toNodes([node]);
      Node.prototype.replaceChild.call(getParentOf(child), node, child);
      notify(added);
      return child;
    },
    get textContent(): string {
      return Reflect.get(Node.prototype, 'textContent', host) as string;
    },
    set textContent(value: string | null) {
      for (const child of getChildren()) {
        child.parentNode?.removeChild(child);
      }
      if (value) {
        overrides.append(value);
      }
    },
  };
  Object.defineProperties(host, Object.getOwnPropertyDescriptors(overrides));

  // HTML パーサーや `insertAdjacentHTML` など、上書きした API を経由せずに末尾へ追加された子要素を移動する。
  const observer = new MutationObserver(() => {
    const added = getSiblingsBetween(boundary, null);
    if (added.length > 0) {
      overrides.append(...added);
    }
  });
  observer.observe(host, { childList: true });

  let destroyed = false;
  onMount(() => () => {
    destroyed = true;
    observer.disconnect();
    boundary.remove();
    for (const key of Object.keys(overrides)) {
      Reflect.deleteProperty(host, key);
    }
    restore();
    // `host` が再接続されたときは新しいコンポーネントが作成されるので、子要素を元の場所に戻しておく。
    host.append(...getChildren());
  });

  let current: Element | undefined;
  return createRawSnippet(() => ({
    render: () => '<span></span>',
    setup(placeholder) {
      current = placeholder;
      placeholder.replaceWith(start, ...getChildren(), end);
      observeRemovals();
      // この時点ではまだ親要素に挿入されていない場合がある。
      queueMicrotask(() => {
        if (current === placeholder) {
          observeRemovals();
          notify(getChildren());
        }
      });
      return () => {
        // `{:else}` などで別の場所に切り替わった場合、子要素は先にそちらへ移動している。
        if (current !== placeholder || destroyed) {
          return;
        }
        current = undefined;
        restore();
        document.createDocumentFragment().append(start, ...getChildren(), end);
      };
    },
  }));
}

function getSiblingsBetween(start: Node, end: Node | null): Node[] {
  const nodes: Node[] = [];
  for (
    let node = start.nextSibling;
    node && node !== end;
    node = node.nextSibling
  ) {
    nodes.push(node);
  }
  return nodes;
}

function toNodes(nodes: (Node | string)[]): Node[] {
  return nodes.flatMap<Node>((node) => {
    if (typeof node === 'string') {
      return document.createTextNode(node);
    }
    return node instanceof DocumentFragment ? [...node.childNodes] : node;
  });
}
