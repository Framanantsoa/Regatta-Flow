import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { EyeIcon, PlusIcon } from '@heroicons/react/24/outline';
import { Button } from '../../components/ui/button';
import { Pagination } from '../../components/ui/pagination';
import DataTable from '../../components/table/data-table';
import { useStages } from '../../hooks/use-stages';
import { useSeasons } from '../../hooks/use-seasons.js';
import { usePorts } from '../../hooks/use-ports.js';
import { formatShortDatetimeEnGB } from '../../utils/stageDate';
import { ErrorMessage } from '../../components/ui/error';

const STAGE_TYPE_BADGE = {
  HEAT: 'is-info',
  SEMIFINAL: 'is-warning',
  FINAL: 'is-success',
};

export function StageList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [seasonId, setSeasonId] = useState('');
  const [stageType, setStageType] = useState('');
  const [startingPort, setStartingPort] = useState('');
  const [finishingPort, setFinishingPort] = useState('');
  const [page, setPage] = useState(1);

  const { stages, meta, loading, error, fetchStages } = useStages();
  const { seasons } = useSeasons({ limit: 100, sortBy: 'start_date', sortOrder: 'DESC' });
  const { ports } = usePorts();

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit: 10,
      sortBy: 'scheduled_at',
      sortOrder: 'ASC',
    };
    if (search.trim()) params.search = search.trim();
    if (seasonId) params.season_id = Number(seasonId);
    if (stageType) params.stage_type = stageType;
    if (startingPort) params.starting_port = Number(startingPort);
    if (finishingPort) params.finishing_port = Number(finishingPort);
    return params;
  }, [page, search, seasonId, stageType, startingPort, finishingPort]);

  useEffect(() => {
    fetchStages(queryParams).catch(() => {});
  }, [fetchStages, queryParams]);

  const handleResetFilters = () => {
    setSearch('');
    setSeasonId('');
    setStageType('');
    setStartingPort('');
    setFinishingPort('');
    setPage(1);
  };

  const columns = useMemo(
    () => [
      {
        key: 'stage_id',
        label: '#',
        width: '4.5rem',
        render: (row) => (
          <span className="has-text-weight-semibold has-text-dark">{row.stage_id}</span>
        ),
      },
      {
        key: 'stage_name',
        label: 'Name',
        render: (row) => (
          <span className="has-text-weight-semibold has-text-link-dark">
            {row.stage_name}
          </span>
        ),
      },
      {
        key: 'stage_type',
        label: 'Type',
        width: '8.5rem',
        render: (row) => (
          <span className={`tag is-light has-text-weight-semibold ${STAGE_TYPE_BADGE[row.stage_type] || 'is-info'}`}>
            {row.stage_type}
          </span>
        ),
      },
      {
        key: 'season_name',
        label: 'Season',
        render: (row) => row.season_name || `Season #${row.season_id}`,
      },
      {
        key: 'route',
        label: 'Course',
        render: (row) => (
          <span>
            {row.starting_port} → {row.finishing_port}
          </span>
        ),
      },
      {
        key: 'distance',
        label: 'Distance',
        render: (row) => (
          <span>
            {row.distance_nm ? `${row.distance_nm} NM` : '—'}
          </span>
        ),
      },
      {
        key: 'scheduled_at',
        label: 'Scheduled',
        render: (row) => formatShortDatetimeEnGB(row.scheduled_at),
      },
      {
        key: 'actions',
        label: 'Actions',
        align: 'right',
        width: '8.5rem',
        render: (row) => (
          <Button
            variant="secondary"
            size="is-small"
            icon={EyeIcon}
            onClick={() => navigate(`/stages/${row.stage_id}`)}
          >
            View
          </Button>
        ),
      },
    ],
    [navigate]
  );

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <div className="level mb-5">
          <div className="level-left">
            <div>
              <span className="tag is-info is-rounded has-text-link has-text-weight-semibold mb-2">
                Race Schedule
              </span>
              <h1 className="title is-3 has-text-link-dark mb-1">Stages</h1>
              <p className="has-text-info-dark">
                Heats, semifinals, and finals across active and upcoming regatta seasons.
              </p>
            </div>
          </div>

          <div className="level-right">
            <Link to="/stages/new" className="button is-link">
              <span className="icon is-small">
                <PlusIcon />
              </span>
              <span>New Stage</span>
            </Link>
          </div>
        </div>

        <div className="box has-background-white mb-4">
          <div className="columns is-multiline is-vcentered">
            <div className="column is-3">
              <label className="label is-small has-text-link-dark">Search</label>
              <input
                type="text"
                className="input is-small"
                placeholder="Stage name..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="column is-2">
              <label className="label is-small has-text-link-dark">Season</label>
              <div className="select is-small is-fullwidth">
                <select
                  value={seasonId}
                  onChange={(e) => {
                    setSeasonId(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Seasons</option>
                  {seasons.map((s) => (
                    <option key={s.season_id} value={s.season_id}>
                      {s.season_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="column is-2">
              <label className="label is-small has-text-link-dark">Type</label>
              <div className="select is-small is-fullwidth">
                <select
                  value={stageType}
                  onChange={(e) => {
                    setStageType(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Types</option>
                  <option value="HEAT">HEAT</option>
                  <option value="SEMIFINAL">SEMIFINAL</option>
                  <option value="FINAL">FINAL</option>
                </select>
              </div>
            </div>
            
            <div className="column is-6">
              <div className="field is-grouped">
                <div className="control">
                  <Button
                    type="button"
                    variant="secondary"
                    size="is-small"
                    onClick={handleResetFilters}
                  >
                    Reset
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {error && <ErrorMessage text={error} />}

        <div className="box has-background-info has-text-dark p-2 mb-5">
          <DataTable
            columns={columns}
            rows={stages}
            getRowKey={(row) => row.stage_id}
            loading={loading}
            emptyMessage="No stages match the selected filters."
          />

          <Pagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 1}
            count={meta?.count ?? stages.length}
            onPageChange={(nextPage) => setPage(nextPage)}
          />
        </div>
      </div>
    </section>
  );
}

export default StageList;
