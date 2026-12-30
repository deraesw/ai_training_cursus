import { visibleText } from './lessons.js';

export function searchIndex(lessons) {
  return lessons.map(({ address, metadata, tokens }) => {
    const blocks = [];
    for (const token of tokens) {
      if (token.type === 'inline') blocks.push(visibleText(token.children));
      if (token.type === 'fence' || token.type === 'code_block') blocks.push(token.content);
    }
    return {
      address,
      title: metadata.title,
      topics: metadata.topics ?? [],
      body: blocks.join('\n'),
    };
  });
}
