import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { Button } from './button';

export function Pagination({
  page = 1,
  totalPages = 1,
  count = 0,
  onPageChange,
}) {
  if (totalPages <= 1 && count === 0) return null;

  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <nav
      className="level is-mobile mt-4"
      aria-label="Pagination"
    >
      <div className="level-left">
        <span className="is-size-7 has-text-grey-dark">
          Page <strong>{page}</strong> / <strong>{Math.max(1, totalPages)}</strong>
          {typeof count === 'number' ? ` (${count} total)` : ''}
        </span>
      </div>

      <div className="level-right">
        <div className="buttons are-small mb-0">
          <Button
            type="button"
            variant="secondary"
            size="is-small"
            icon={ChevronLeftIcon}
            disabled={!canPrev}
            onClick={() => onPageChange(page - 1)}
          >
            Prev
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="is-small"
            icon={ChevronRightIcon}
            disabled={!canNext}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </nav>
  );
}

export default Pagination;
