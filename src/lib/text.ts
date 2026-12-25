/** Bỏ dấu để gõ "tieu de" vẫn tìm thấy "Tiêu đề". */
export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
