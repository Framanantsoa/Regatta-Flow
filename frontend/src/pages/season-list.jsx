import { useMemo, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { EyeIcon } from '@heroicons/react/24/outline';
import { Button } from '../components/ui/button';
import { InfoModal } from '../components/ui/info-modal';
import { SeasonFilterBar } from '../components/ui/season-filter-bar';
import { Pagination } from '../components/ui/pagination';
import DataTable from '../components/table/data-table';
import { useSeasons } from '../hooks/use-seasons.js';
import { ErrorMessage } from '../components/ui/error.jsx';
import { TabTitle } from '../components/table/table-title.jsx';

const STATUS_TAG_CLASS = {
  UPCOMING: 'is-info is-light',
  ACTIVE: 'is-success is-light',
  COMPLETED: 'is-link is-light',
  ARCHIVED: 'is-dark is-light',
};

function formatDate(value) {
  if (!value) return '—';
  const parsed = typeof value === 'string' ? parseISO(value) : new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : format(parsed, 'MMM d, yyyy');
}

export function SeasonList() {
  const [search, setSearch] = useState('');
  const [seasonYear, setSeasonYear] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [selectedSeason, setSelectedSeason] = useState(null);

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit: 10,
      sortBy: 'start_date',
      sortOrder: 'DESC',
    };
    if (search.trim()) params.search = search.trim();
    if (String(seasonYear).trim()) params.season_year = Number(seasonYear);
    if (status) params.status = status;
    return params;
  }, [page, search, seasonYear, status]);

  const { seasons, meta, loading, error } = useSeasons(queryParams);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleSeasonYearChange = (value) => {
    setSeasonYear(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setSeasonYear('');
    setStatus('');
    setPage(1);
  };

  const columns = useMemo(() => [
    {
      key: 'season_id', label: '#', width: '4.5rem',
      render: (season) => (
        <span className="has-text-weight-semibold has-text-dark">{season.season_id}</span>
      ),
    },
    {
      key: 'season_name', label: 'Season Name',
      render: (season) => (
        <span className="has-text-weight-semibold has-text-link-dark">
          {season.season_name}
        </span>
      ),
    },
    {
      key: 'season_year', label: 'Year', width: '6.5rem',
      render: (season) => (
        <span className="has-text-dark">{season.season_year}</span>
      ),
    },
    {
      key: 'dates', label: 'Schedule',
      render: (season) => (
        <span className="has-text-dark is-size-7">
          {formatDate(season.start_date)} – {formatDate(season.end_date)}
        </span>
      ),
    },
    {
      key: 'status', label: 'Status', width: '8.5rem',
      render: (season) => (
        <span className={`tag is-rounded has-text-weight-semibold ${STATUS_TAG_CLASS[season.status] ?? 'is-light'}`}>
          {season.status}
        </span>
      ),
    },
    {
      key: 'actions', label: 'Details', align: 'right', width: '8.5rem',
      render: (season) => (
        <Button
          variant="secondary"
          size="is-small"
          icon={EyeIcon}
          onClick={() => setSelectedSeason(season)}
        >
          View
        </Button>
      ),
    },
  ], []);

  const modalDetails = useMemo(() => {
    if (!selectedSeason) return [];

    return [
      { label: 'Season ID', value: `#${selectedSeason.season_id}` },
      { label: 'Year', value: String(selectedSeason.season_year) },
      { label: 'Start Date', value: formatDate(selectedSeason.start_date) },
      { label: 'End Date', value: formatDate(selectedSeason.end_date) },
      { label: 'Status', value: selectedSeason.status },
    ];
  }, [selectedSeason]);

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <TabTitle
          badgeText='Championship Calendar'
          title='Seasons' 
          subtitle='Race seasons, schedules, and current championship statuses.'
        />

        <SeasonFilterBar
          search={search}
          seasonYear={seasonYear}
          status={status}
          onSearchChange={handleSearchChange}
          onSeasonYearChange={handleSeasonYearChange}
          onStatusChange={handleStatusChange}
          onReset={handleResetFilters}
        />

        {error && <ErrorMessage text={error} />}

        <div className="box has-background-info has-text-dark p-2 mb-5">
          <DataTable
            columns={columns}
            rows={seasons}
            getRowKey={(season) => season.season_id}
            loading={loading}
            emptyMessage="No seasons match the selected filters."
          />

          <Pagination
            page={meta.page ?? page}
            totalPages={meta.totalPages ?? 1}
            count={meta.count ?? seasons.length}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>

        <InfoModal
          isOpen={Boolean(selectedSeason)}
          onClose={() => setSelectedSeason(null)}
          title={selectedSeason?.season_name ?? 'Season Details'}
          subtitle="Season Info"
          details={modalDetails}
        />
      </div>
    </section>
  );
}

export default SeasonList;
