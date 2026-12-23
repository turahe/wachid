interface BlogPaginationProps {
  visible: number;
  total: number;
  onLoadMore: () => void;
}

export function BlogPagination({ visible, total, onLoadMore }: BlogPaginationProps) {
  if (visible >= total) return null;
  return (
    <div className="blog-pagination">
      <button type="button" onClick={onLoadMore}>
        Load more articles
      </button>
      <p>
        Showing {visible} of {total}
      </p>
    </div>
  );
}
