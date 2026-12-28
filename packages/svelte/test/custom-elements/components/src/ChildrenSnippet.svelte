<svelte:options customElement={{ shadow: 'none', tag: 'children-snippet' }} />

<script lang="ts">
  import { createChildrenSnippet } from '../../../../src/custom-elements/create-children-snippet.ts';

  export interface ChildrenSnippetProps {
    /** 子要素のレンダリング先 */
    readonly layout?: 'aside' | 'box' | 'none' | 'root';
    readonly content?: boolean;
    readonly footer?: boolean;
  }
  let { content = true, footer = false, layout = 'box' }: ChildrenSnippetProps =
    $props();
  const children = createChildrenSnippet($host(), (host, parent, added) => {
    const texts = added.map((node) => node.textContent).join(',');
    host.dataset.added = `${
      host.dataset.added ?? ''
    }[${parent.className}:${texts}]`;
  });
</script>

{#if layout === 'box'}
  <div class="box">
    {#if content}
      <hr />
      {@render children()}
    {/if}
  </div>
{:else if layout === 'aside'}
  <aside>{@render children()}</aside>
{:else if layout === 'root'}
  <hr />
  {@render children()}
{/if}
{#if footer}
  <footer></footer>
{/if}
