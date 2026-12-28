import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";
import { adminPlannerStatusExamples } from "../infrastructure/fixtures/adminPlannerStatusExamples";
import { AdminPlannerStatusView } from "./AdminPlannerStatusView";

const meta = {
  title: "Admin/Travel planner operational status",
  component: AdminPlannerStatusView,
  parameters: { layout: "padded" },
  args: {
    loading: false,
    refreshing: false,
    error: null,
    lastSuccessAt: "2026-12-28T08:21:00Z",
    onRetry: fn(),
  },
} satisfies Meta<typeof AdminPlannerStatusView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ok: Story = { args: { data: adminPlannerStatusExamples.OK } };
export const Warning: Story = {
  args: { data: adminPlannerStatusExamples.WARNING },
};
export const Critical: Story = {
  args: { data: adminPlannerStatusExamples.CRITICAL },
};
export const Unknown: Story = {
  args: { data: adminPlannerStatusExamples.UNKNOWN },
};
export const Loading: Story = { args: { data: null, loading: true } };
export const NetworkFailure: Story = {
  args: { data: null, error: { kind: "failure" } },
};
export const Forbidden: Story = {
  args: { data: null, error: { kind: "forbidden" } },
};
