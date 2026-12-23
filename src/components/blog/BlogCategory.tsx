interface BlogCategoryProps {
  categories: string[];
  active: string;
  onChange: (category: string) => void;
}

export function BlogCategory({ categories, active, onChange }: BlogCategoryProps) {
  return (
    <div className="blog-categories" role="tablist" aria-label="Article categories">
      {categories.map((category) => (
        <button
          key={category}
          type="button"
          role="tab"
          aria-selected={active === category}
          className={`blog-category ${active === category ? 'is-active' : ''}`}
          onClick={() => onChange(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}
