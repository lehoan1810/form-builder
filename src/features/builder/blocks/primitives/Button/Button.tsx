import type { ProductLookup } from "../../../utils/product-lookup";
import { px } from "../../../utils/style";
import { safeHref } from "../../../utils/url";
import type { BlockViewProps } from "../../block.types";
import { CommerceButton } from "./CommerceButton";

type Props = BlockViewProps<"Button"> & { lookup: ProductLookup; isEditing: boolean };

export function Button({
  ref,
  id,
  label,
  action = { type: "NONE" },
  variant,
  backgroundColor,
  textColor,
  borderRadius,
  paddingX,
  paddingY,
  lookup,
  isEditing,
}: Props) {
  const solid = variant === "solid" || variant == null;
  const className =
    "inline-block max-w-full border text-center font-semibold no-underline transition-opacity hover:opacity-90";
  const style = {
    backgroundColor: solid ? backgroundColor : "transparent",
    borderColor: variant === "ghost" ? "transparent" : backgroundColor,
    color: textColor,
    borderRadius: px(borderRadius),
    paddingInline: px(paddingX),
    paddingBlock: px(paddingY),
  };

  // Trong editor mọi loại nút đều là thẻ tĩnh: không điều hướng, không chạm tới giỏ hàng.
  if (!isEditing && (action.type === "OPEN_CART" || action.type === "ADD_TO_CART" || action.type === "BUY_NOW")) {
    const own = action.type === "OPEN_CART" ? null : action;
    const variants = lookup.status === "ready" ? lookup.product.variants : [];
    return (
      <CommerceButton
        id={id}
        label={label}
        type={action.type}
        hasOwnProduct={Boolean(own?.productId)}
        ownVariant={variants.find((v) => v.id === own?.variantId) ?? null}
        className={className}
        style={style}
      />
    );
  }

  let href: string | undefined;
  if (!isEditing && action.type === "OPEN_URL") href = safeHref(action.url);
  if (!isEditing && action.type === "SCROLL_TO_SECTION" && action.targetId) href = `#${action.targetId}`;
  return (
    <a ref={ref} data-block-id={id} href={href} draggable={false} className={className} style={style}>
      {label}
    </a>
  );
}
