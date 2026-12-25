import type { BuilderData } from "../types/blocks";

/** Trang tổng hợp gồm các cụm 10 node; `nodes` phải là bội số của 10. ID xác định trước nên test lặp lại được. */
export function createBenchmarkPage(nodes: number): BuilderData {
  let count = 0;
  const id = (type: string) => `${type}-bench-${count++}`;
  const heading = () => ({
    type: "Heading" as const,
    props: {
      id: id("Heading"), text: `Tiêu đề ${count}`, level: "h3" as const,
      fontSize: { desktop: 24, mobile: 20 }, fontWeight: 600, color: "#0f172a", align: "left" as const,
    },
  });
  const text = () => ({
    type: "Text" as const,
    props: {
      id: id("Text"), text: "Nội dung mô tả ngắn cho khối đo hiệu năng.",
      fontSize: { desktop: 16 }, lineHeight: 1.6, color: "#475569", align: "left" as const,
    },
  });
  const button = () => ({
    type: "Button" as const,
    props: {
      id: id("Button"), label: "Xem thêm", action: { type: "OPEN_URL" as const, url: "#" }, variant: "solid" as const,
      backgroundColor: "#4f46e5", textColor: "#ffffff", borderRadius: 8, paddingX: 16, paddingY: 8,
    },
  });
  const image = () => ({
    type: "Image" as const,
    props: {
      id: id("Image"), src: "/images/hero.svg", alt: "Minh họa", width: 100,
      aspectRatio: "16/9" as const, objectFit: "cover" as const, borderRadius: 8,
    },
  });
  const stack = (items: ReturnType<typeof heading | typeof text | typeof button>[]) => ({
    type: "Stack" as const,
    props: {
      id: id("Stack"), items, direction: "vertical" as const, gap: 12,
      alignItems: "start" as const, justifyContent: "start" as const,
    },
  });

  const content = Array.from({ length: nodes / 10 }, () => ({
    type: "Section" as const,
    props: {
      id: id("Section"), backgroundColor: "#ffffff", paddingTop: 24, paddingBottom: 24,
      paddingLeft: 24, paddingRight: 24, minHeight: 0,
      items: [{
        type: "Grid" as const,
        props: {
          id: id("Grid"), columns: { desktop: 3, mobile: 1 }, gap: 24, alignItems: "start" as const,
          items: [stack([heading(), text(), button()]), image(), stack([heading(), text()])],
        },
      }],
    },
  }));

  return {
    root: { props: { title: `Benchmark ${nodes}`, description: "", backgroundColor: "#ffffff" } },
    content,
  };
}
