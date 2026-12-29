import type { BookNoteMaterial } from "../model";

const toMaterialText = ({ kind, content, source }: BookNoteMaterial): string =>
  kind === "quote" ? `"${content}" (${source})` : `${content} (${source})`;

/**
 * 가져온 글을 쓰던 글 뒤에 한 줄씩 붙인다.
 *
 * 커서 자리에 넣지 않는 이유는, 창을 열면 커서가 보이지 않아 문장 한가운데에 끼어들어도
 * 넣고 나서야 알 수 있기 때문이다.
 */
export const appendMaterials = (
  text: string,
  materials: readonly BookNoteMaterial[],
): string => {
  const written = text.trimEnd();

  return [...(written ? [written] : []), ...materials.map(toMaterialText)].join(
    "\n",
  );
};
