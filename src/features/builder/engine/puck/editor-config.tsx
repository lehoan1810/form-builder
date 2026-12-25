import type { PuckComponent } from "@puckeditor/core";
import { cartIconEditor } from "../../blocks/commerce/CartIcon/CartIcon.puck";
import { productCardEditor } from "../../blocks/commerce/ProductCard/ProductCard.puck";
import { productDescriptionEditor } from "../../blocks/commerce/ProductDescription/ProductDescription.puck";
import { productGalleryEditor } from "../../blocks/commerce/ProductGallery/ProductGallery.puck";
import { productPriceEditor } from "../../blocks/commerce/ProductPrice/ProductPrice.puck";
import { productSectionEditor } from "../../blocks/commerce/ProductSection/ProductSection.puck";
import { productTitleEditor } from "../../blocks/commerce/ProductTitle/ProductTitle.puck";
import { quantitySelectorEditor } from "../../blocks/commerce/QuantitySelector/QuantitySelector.puck";
import { variantSelectorEditor } from "../../blocks/commerce/VariantSelector/VariantSelector.puck";
import { columnEditor } from "../../blocks/layouts/Column/Column.puck";
import { containerEditor } from "../../blocks/layouts/Container/Container.puck";
import { gridEditor } from "../../blocks/layouts/Grid/Grid.puck";
import { rowEditor } from "../../blocks/layouts/Row/Row.puck";
import { sectionEditor } from "../../blocks/layouts/Section/Section.puck";
import { stackEditor } from "../../blocks/layouts/Stack/Stack.puck";
import { heroEditor } from "../../blocks/presets/Hero/Hero.puck";
import { buttonEditor } from "../../blocks/primitives/Button/Button.puck";
import { dividerEditor } from "../../blocks/primitives/Divider/Divider.puck";
import { headingEditor } from "../../blocks/primitives/Heading/Heading.puck";
import { imageEditor } from "../../blocks/primitives/Image/Image.puck";
import { spacerEditor } from "../../blocks/primitives/Spacer/Spacer.puck";
import { textEditor } from "../../blocks/primitives/Text/Text.puck";
import { colorField } from "../../fields";
import type { BuilderConfig } from "../../types/blocks";
import { BlockBoundary } from "./BlockBoundary";
import { renderConfig } from "./render-config";
import { withProduct } from "./withProduct";

function guard<P>(Render: PuckComponent<P>): PuckComponent<P> {
  return function GuardedBlock(props) {
    return (
      <BlockBoundary id={props.id} dragRef={props.puck.dragRef} resetKey={props}>
        <Render {...props} />
      </BlockBoundary>
    );
  };
}

const { components: views } = renderConfig;

export const editorConfig: BuilderConfig = {
  root: {
    ...renderConfig.root,
    label: "Trang",
    fields: {
      title: { type: "text", label: "Tiêu đề trang" },
      description: { type: "textarea", label: "Mô tả (SEO)" },
      backgroundColor: colorField("Màu nền trang"),
    },
    defaultProps: {
      title: "Trang mới",
      description: "",
      backgroundColor: "#ffffff",
    },
  },
  categories: {
    basic: { title: "Cơ bản", components: ["Heading", "Text", "Button", "Image", "Divider", "Spacer"] },
    layout: { title: "Bố cục", components: ["Section", "Container", "Row", "Column", "Grid", "Stack"] },
    templates: { title: "Mẫu dựng sẵn", components: ["Hero"] },
    commerce: {
      title: "Bán hàng",
      components: ["ProductSection", "ProductCard", "ProductGallery", "ProductTitle", "ProductPrice", "ProductDescription", "VariantSelector", "QuantitySelector", "CartIcon"],
    },
  },
  components: {
    Heading: { ...headingEditor, inline: true, render: guard(views.Heading.render) },
    Text: { ...textEditor, inline: true, render: guard(views.Text.render) },
    Button: { ...buttonEditor, inline: true, render: guard(views.Button.render) },
    Image: { ...imageEditor, inline: true, render: guard(views.Image.render) },
    Divider: { ...dividerEditor, inline: true, render: guard(views.Divider.render) },
    Spacer: { ...spacerEditor, inline: true, render: guard(views.Spacer.render) },
    Section: { ...sectionEditor, inline: true, render: guard(views.Section.render) },
    Container: { ...containerEditor, inline: true, render: guard(views.Container.render) },
    Row: { ...rowEditor, inline: true, render: guard(views.Row.render) },
    Column: { ...columnEditor, inline: true, render: guard(views.Column.render) },
    Grid: { ...gridEditor, inline: true, render: guard(views.Grid.render) },
    Stack: { ...stackEditor, inline: true, render: guard(views.Stack.render) },
    Hero: { ...heroEditor, inline: true, render: guard(views.Hero.render) },
    ProductSection: { ...productSectionEditor, inline: true, render: guard(withProduct(views.ProductSection.render)) },
    ProductGallery: { ...productGalleryEditor, inline: true, render: guard(views.ProductGallery.render) },
    ProductTitle: { ...productTitleEditor, inline: true, render: guard(views.ProductTitle.render) },
    ProductPrice: { ...productPriceEditor, inline: true, render: guard(views.ProductPrice.render) },
    ProductDescription: { ...productDescriptionEditor, inline: true, render: guard(views.ProductDescription.render) },
    VariantSelector: { ...variantSelectorEditor, inline: true, render: guard(views.VariantSelector.render) },
    QuantitySelector: { ...quantitySelectorEditor, inline: true, render: guard(views.QuantitySelector.render) },
    CartIcon: { ...cartIconEditor, inline: true, render: guard(views.CartIcon.render) },
    ProductCard: { ...productCardEditor, inline: true, render: guard(withProduct(views.ProductCard.render)) },
  },
};
