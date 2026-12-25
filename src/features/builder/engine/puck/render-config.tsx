import { CartIcon } from "../../blocks/commerce/CartIcon/CartIcon";
import { ProductCard } from "../../blocks/commerce/ProductCard/ProductCard";
import { ProductDescription } from "../../blocks/commerce/ProductDescription/ProductDescription";
import { ProductGallery } from "../../blocks/commerce/ProductGallery/ProductGallery";
import { ProductPrice } from "../../blocks/commerce/ProductPrice/ProductPrice";
import { ProductSection } from "../../blocks/commerce/ProductSection/ProductSection";
import { ProductTitle } from "../../blocks/commerce/ProductTitle/ProductTitle";
import { QuantitySelector } from "../../blocks/commerce/QuantitySelector/QuantitySelector";
import { VariantSelector } from "../../blocks/commerce/VariantSelector/VariantSelector";
import { Column } from "../../blocks/layouts/Column/Column";
import { Container } from "../../blocks/layouts/Container/Container";
import { Grid } from "../../blocks/layouts/Grid/Grid";
import { Row } from "../../blocks/layouts/Row/Row";
import { Section } from "../../blocks/layouts/Section/Section";
import { Stack } from "../../blocks/layouts/Stack/Stack";
import { Hero } from "../../blocks/presets/Hero/Hero";
import { Button } from "../../blocks/primitives/Button/Button";
import { Divider } from "../../blocks/primitives/Divider/Divider";
import { Heading } from "../../blocks/primitives/Heading/Heading";
import { Image as ImageBlock } from "../../blocks/primitives/Image/Image";
import { Spacer } from "../../blocks/primitives/Spacer/Spacer";
import { Text } from "../../blocks/primitives/Text/Text";
import { slotField } from "../../schemas/nesting";
import type { RenderConfig } from "../../types/blocks";
import { actionProductId, lookupProduct } from "../../utils/product-lookup";

/**
 * Cấu hình render dùng chung cho editor và trang public (chạy được trong Server Component).
 * Không import field, label hay UI của editor vào đây.
 *
 * `inline: true` bỏ wrapper <div> của Puck để DOM trong canvas trùng với DOM đã xuất bản.
 */
export const renderConfig: RenderConfig = {
  root: {
    render: ({ children, backgroundColor }) => (
      <main className="min-h-dvh" style={{ backgroundColor }}>
        {children}
      </main>
    ),
  },
  components: {
    Heading: {
      inline: true,
      render: ({ puck, ...props }) => <Heading {...props} ref={puck.dragRef} />,
    },
    Text: {
      inline: true,
      render: ({ puck, ...props }) => <Text {...props} ref={puck.dragRef} />,
    },
    Button: {
      inline: true,
      render: ({ puck, ...props }) => (
        <Button
          {...props}
          ref={puck.dragRef}
          isEditing={puck.isEditing}
          lookup={lookupProduct(puck.metadata, actionProductId(props.action))}
        />
      ),
    },
    Image: {
      inline: true,
      render: ({ puck, ...props }) => <ImageBlock {...props} ref={puck.dragRef} />,
    },
    Divider: {
      inline: true,
      render: ({ puck, ...props }) => <Divider {...props} ref={puck.dragRef} />,
    },
    Spacer: {
      inline: true,
      render: ({ puck, ...props }) => <Spacer {...props} ref={puck.dragRef} />,
    },
    Section: {
      inline: true,
      fields: { items: slotField("Section") },
      render: ({ puck, ...props }) => <Section {...props} ref={puck.dragRef} />,
    },
    Container: {
      inline: true,
      fields: { items: slotField("Container") },
      render: ({ puck, ...props }) => <Container {...props} ref={puck.dragRef} />,
    },
    Row: {
      inline: true,
      fields: { items: slotField("Row") },
      render: ({ puck, ...props }) => <Row {...props} ref={puck.dragRef} />,
    },
    Column: {
      inline: true,
      fields: { items: slotField("Column") },
      render: ({ puck, ...props }) => <Column {...props} ref={puck.dragRef} />,
    },
    Grid: {
      inline: true,
      fields: { items: slotField("Grid") },
      render: ({ puck, ...props }) => <Grid {...props} ref={puck.dragRef} />,
    },
    Stack: {
      inline: true,
      fields: { items: slotField("Stack") },
      render: ({ puck, ...props }) => <Stack {...props} ref={puck.dragRef} />,
    },
    Hero: {
      inline: true,
      fields: { items: slotField("Hero") },
      render: ({ puck, ...props }) => <Hero {...props} ref={puck.dragRef} />,
    },
    ProductSection: {
      inline: true,
      fields: { items: slotField("ProductSection") },
      render: ({ puck, productId, ...props }) => (
        <ProductSection
          {...props}
          ref={puck.dragRef}
          isEditing={puck.isEditing}
          lookup={lookupProduct(puck.metadata, productId)}
        />
      ),
    },
    ProductGallery: {
      inline: true,
      render: ({ puck, ...props }) => (
        <ProductGallery {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    ProductTitle: {
      inline: true,
      render: ({ puck, ...props }) => (
        <ProductTitle {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    ProductPrice: {
      inline: true,
      render: ({ puck, ...props }) => (
        <ProductPrice {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    ProductDescription: {
      inline: true,
      render: ({ puck, ...props }) => (
        <ProductDescription {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    VariantSelector: {
      inline: true,
      render: ({ puck, ...props }) => (
        <VariantSelector {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    QuantitySelector: {
      inline: true,
      render: ({ puck, ...props }) => (
        <QuantitySelector {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    CartIcon: {
      inline: true,
      render: ({ puck, ...props }) => (
        <CartIcon {...props} ref={puck.dragRef} isEditing={puck.isEditing} />
      ),
    },
    ProductCard: {
      inline: true,
      render: ({ puck, productId, ...props }) => (
        <ProductCard
          {...props}
          ref={puck.dragRef}
          isEditing={puck.isEditing}
          lookup={lookupProduct(puck.metadata, productId)}
        />
      ),
    },
  },
};
