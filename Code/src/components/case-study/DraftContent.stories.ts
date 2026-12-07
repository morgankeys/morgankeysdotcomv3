import DraftContent from "./DraftContent.astro";

const meta = {
  title: "Components/Case study/DraftContent",
  component: DraftContent,
  args: {
    slots: {
      default:
        "<p>The long-form body in progress. It shows while drafts are on.</p>",
      published:
        "<p>What ships instead. It shows while drafts are off, and on staging and production.</p>",
    },
  },
};

export default meta;

export const Default = {};

export const DraftOnly = {
  args: {
    slots: {
      default: "<p>A section with nothing in its place once it ships.</p>",
    },
  },
};
