"use client";

import { Component, type ReactNode } from "react";

type Props = {
  id: string;
  dragRef: ((element: Element | null) => void) | null;
  /** Đổi giá trị (tức là props của block thay đổi) thì thử render lại. */
  resetKey: unknown;
  children: ReactNode;
};

/** Cô lập lỗi render của một block để phần còn lại của canvas vẫn dùng được. */
export class BlockBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev: Props) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey)
      this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div
        ref={this.props.dragRef}
        data-block-id={this.props.id}
        role="alert"
        className="border border-dashed border-red-400 bg-red-50 p-4 text-sm text-red-700"
      >
        Thành phần này gặp lỗi khi hiển thị. Hãy sửa thuộc tính hoặc xóa nó.
      </div>
    );
  }
}
