import { z } from "zod";
import {
  SCHEMA_VERSION,
  type BlockType,
  type BuilderData,
  type StoredPage,
} from "../types/blocks";
import { blockSchemas, rootSchema } from "./blocks";
import { migrateV1 } from "./migrate-v1";
import { canNest, SLOT_RULES } from "./nesting";
import { upgradeButtons } from "./upgrade-buttons";

const MAX_DEPTH = 50;

const nodeSchema = z.object({
  type: z.string(),
  props: z.looseObject({ id: z.string().min(1) }),
});
const documentSchema = z.object({
  root: z.object({ props: z.record(z.string(), z.unknown()).optional() }),
  content: z.array(z.unknown()),
  zones: z.record(z.string(), z.array(z.unknown())).optional(),
});
const storedPageSchema = z.object({
  schemaVersion: z.union([z.literal(1), z.literal(SCHEMA_VERSION)]),
  revision: z.number().int().nonnegative(),
  data: z.unknown(),
});

export class DocumentError extends Error {
  name = "DocumentError";
}

const isBlockType = (type: string): type is BlockType =>
  Object.hasOwn(blockSchemas, type);

/** Thiếu prop là hợp lệ (renderer tự xử lý); sai kiểu thì không. */
function checkProps(
  schema: z.ZodObject,
  props: Record<string, unknown>,
  where: string,
) {
  const present = Object.fromEntries(
    Object.entries(props).filter(([, value]) => value != null),
  );
  const result = schema.partial().safeParse(present);
  if (!result.success) {
    const issue = result.error.issues[0];
    throw new DocumentError(
      `${where}: thuộc tính "${issue.path.join(".")}" không hợp lệ.`,
    );
  }
}

function checkNodes(
  nodes: unknown[],
  parent: BlockType | null,
  ids: Set<string>,
  depth: number,
) {
  if (depth > MAX_DEPTH)
    throw new DocumentError(`Tài liệu lồng quá ${MAX_DEPTH} cấp.`);

  for (const raw of nodes) {
    const parsed = nodeSchema.safeParse(raw);
    if (!parsed.success)
      throw new DocumentError("Có thành phần thiếu type hoặc id.");
    const { type, props } = parsed.data;

    if (!isBlockType(type))
      throw new DocumentError(`Loại thành phần không xác định: "${type}".`);
    if (ids.has(props.id))
      throw new DocumentError(`ID bị trùng: "${props.id}".`);
    ids.add(props.id);
    if (parent && !canNest(parent, type))
      throw new DocumentError(`${type} không được phép nằm trong ${parent}.`);

    const { items, ...rest } = props;
    checkProps(blockSchemas[type], rest, `${type} (${props.id})`);

    if (items == null) continue;
    if (!SLOT_RULES[type] || !Array.isArray(items))
      throw new DocumentError(`${type} (${props.id}): "items" không hợp lệ.`);
    checkNodes(items, type, ids, depth + 1);
  }
}

/** Kiểm tra dữ liệu không tin cậy. Ném DocumentError kèm thông báo dành cho người dùng. */
export function parseDocument(input: unknown): BuilderData {
  const parsed = documentSchema.safeParse(input);
  if (!parsed.success)
    throw new DocumentError("Cấu trúc tài liệu không hợp lệ.");
  const { root, content, zones } = parsed.data;
  if (zones && Object.values(zones).some((zone) => zone.length > 0))
    throw new DocumentError("Định dạng DropZone cũ (zones) không được hỗ trợ.");

  checkProps(rootSchema, root.props ?? {}, "Trang");
  checkNodes(content, null, new Set(), 1);
  // Toàn bộ cây vừa được kiểm tra ở trên nên việc thu hẹp kiểu tại đây là an toàn.
  return input as BuilderData;
}

export function parseStoredPage(input: unknown): StoredPage {
  const parsed = storedPageSchema.safeParse(input);
  if (!parsed.success)
    throw new DocumentError(
      `Tệp không đúng định dạng trang (cần schemaVersion ${SCHEMA_VERSION}).`,
    );
  const { schemaVersion, revision, data } = parsed.data;
  return {
    schemaVersion: SCHEMA_VERSION,
    revision,
    data: parseDocument(upgradeButtons(schemaVersion === 1 ? migrateV1(data) : data)),
  };
}
