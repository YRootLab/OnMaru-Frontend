export function storyHashtags(story: { title: string; contentTags: string[] }) {
  const customTags = story.contentTags.filter(
    (t) => !t.includes('대한민국') && !t.includes('소리')
  );
  const titleKeyword = story.title?.split(/[-?\s]/)[0];
  const baseTags = [
    titleKeyword,
    '한옥도슨트',
    '오디오가이드',
    '조선생활상',
    '전통공간',
    '청학동',
  ].filter((t): t is string => Boolean(t && t.trim() && !t.includes('대한민국')));

  const merged = [...new Set([...customTags, ...baseTags])]
    .map((t) => (t.startsWith('#') ? t : `#${t.trim()}`))
    .filter((t) => t.length > 1);
  return merged.slice(0, 4);
}
