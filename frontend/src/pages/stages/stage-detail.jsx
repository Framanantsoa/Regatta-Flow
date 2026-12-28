import { useEffect, useMemo, useState } from 'react';
import {
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { ConfirmModal } from '../../components/ui/confirm-modal';
import { DetailField } from '../../components/ui/detail-field';
import { useStages } from '../../hooks/use-stages';
import { formatShortDatetimeEnGB } from '../../utils/stageDate';
import { BackButton, Button } from '../../components/ui/button';
import { Link, useNavigate, useParams, useLocation } from 'react-router';
import { ErrorMessage } from '../../components/ui/error';
import { DetailHeader } from '../../components/ui/detail-header';
import { DetailSubtitle } from '../../components/ui/detail-subtitle';
import { DetailSectionSeparator } from '../../components/ui/detail-separator';
import DataTable from '../../components/table/data-table';

const STATUS_TAG_CLASS = {
  FINISHED: 'is-light',
  DNF: 'is-warning has-text-warning-light',
  DNS: 'is-light',
  DSQ: 'is-danger has-text-danger-light',
};

function getStandingRowClass(row, stageType) {
  if (stageType === 'FINAL') {
    return undefined;
  }

  return row.is_eligible
    ? 'has-background-success-light'
    : 'has-background-danger-light';
}

export function StageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const rawFrom = location.state?.from;
  const backTo =
    typeof rawFrom === 'string' && rawFrom.startsWith('/stages')
      ? rawFrom
      : '/stages';

  const editState = backTo !== '/stages' ? { state: { from: backTo } } : undefined;

  const {
    stage,
    standings,
    loading,
    standingsLoading,
    submitting,
    error,
    standingsError,
    fetchStageById,
    fetchStageStandings,
    deleteStage,
  } = useStages();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchStageById(id).catch(() => {});
      fetchStageStandings(id).catch(() => {});
    }
  }, [id, fetchStageById, fetchStageStandings]);

  const handleConfirmDelete = async () => {
    try {
      await deleteStage(id);
      setIsDeleteModalOpen(false);
      navigate(backTo, { replace: true });
    } catch {
      setIsDeleteModalOpen(false);
    }
  };

  const standingColumns = useMemo(() => [
    {
      key: 'position', label: 'Pos', width: '4.5rem',
      render: (row) => (
        <span className="has-text-weight-semibold has-text-dark">
          {row.position ?? '—'}
        </span>
      ),
    },
    {
      key: 'ship', label: 'Ship',
      render: (row) => (
        <span className="has-text-weight-semibold has-text-link-dark">
          {row.ship ?? row.ship_name ?? '—'}
        </span>
      ),
    },
    {
      key: 'club', label: 'Club',
      render: (row) => (
        <span className="has-text-dark">{row.club ?? '—'}</span>
      ),
    },
    {
      key: 'status', label: 'Status', width: '8rem', align: 'center',
      render: (row) => (
        <span className={`tag is-rounded ${STATUS_TAG_CLASS[row.status] ?? 'is-light'}`}>
          {row.status}
        </span>
      ),
    },
    {
      key: 'elapsed_times', label: 'Elapsed Time',
      render: (row) => (
        <span className="has-text-dark">{row.elapsed_times ?? '—'}</span>
      ),
    },
    {
      key: 'point', label: 'Points', align: 'right', width: '6.5rem',
      render: (row) => (
        <span className="has-text-weight-semibold has-text-dark">
          {row.point ?? 0}
        </span>
      ),
    },
    {
      key: 'is_eligible', label: 'Next Stage', align: 'center', width: '8.5rem',
      render: (row) =>
        stage?.stage_type === 'FINAL' ? (
          <span className="has-text-grey">—</span>
        ) : (
          <span
            className={`tag is-rounded ${
              row.is_eligible ? 'is-success has-text-success-light' : 'is-danger has-text-danger-light'
            }`}
          >
            {row.is_eligible ? 'Qualified' : 'Eliminated'}
          </span>
        ),
    },
  ], []);

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <BackButton to={backTo} backLabel="Back to Stages" />

        {error && <ErrorMessage text={error} />}

        {loading ? (
          <div className="box has-background-white-ter has-text-grey">
            Loading stage details...
          </div>
        ) : !stage ? (
          <div className="notification is-warning is-light">
            Stage not found.
          </div>
        ) : (
          <>
            <div className="box has-background-white mb-5">
              <DetailHeader
                badge={stage.stage_type}
                title={stage.stage_name}
                subtitle={`${stage.season_name}`}
                actions={
                  <div className="buttons">
                    <Link
                      to={`/stages/${stage.stage_id}/edit`}
                      state={editState?.state}
                      className="button is-info is-light"
                    >
                      <span className="icon is-small">
                        <PencilSquareIcon />
                      </span>
                      <span>Edit</span>
                    </Link>

                    <Button
                      variant="danger"
                      size="is-normal"
                      icon={TrashIcon}
                      onClick={() => setIsDeleteModalOpen(true)}
                    >
                      Delete
                    </Button>
                  </div>
                }
              />

              <div className="mb-5">
                <DetailSubtitle label="Basic Information" />
                <div className="columns is-multiline">
                  <DetailField
                    label="Scheduled Date & Time"
                    value={formatShortDatetimeEnGB(stage.scheduled_at)}
                  />
                  <DetailField
                    label="Distance"
                    value={stage.distance_nm ? `${stage.distance_nm} NM` : '—'}
                  />
                  <DetailField
                    label="Starting Port"
                    value={`${stage.starting_port} ${stage.starting_port_id ? `(#${stage.starting_port_id})` : ''}`}
                  />
                  <DetailField
                    label="Finishing Port"
                    value={`${stage.finishing_port} ${stage.finishing_port_id ? `(#${stage.finishing_port_id})` : ''}`}
                  />
                </div>
              </div>

              <DetailSectionSeparator />

              <div>
                <DetailSubtitle label="Traceability" />
                <div className="columns is-multiline">
                  <DetailField
                    label="Created"
                    value={formatShortDatetimeEnGB(stage.created_at)}
                  />
                  <DetailField
                    label="User Timezone"
                    value={stage.timezone_offset}
                  />
                  <DetailField
                    label="Last Update"
                    value={formatShortDatetimeEnGB(stage.updated_at)}
                  />
                </div>
              </div>
            </div>

            <div className="box has-background-white">
              <DetailHeader
                badge={stage.stage_type}
                title="Ranking in this stage"
                subtitle={`${stage.stage_name} ••• ${stage.season_name}`}
                actions={
                  <div className="buttons">
                    <Link
                      to={`/stages/${stage.stage_id}/standings`}
                      className="button is-info is-light"
                    >
                      <span className="icon is-small">
                        <PencilSquareIcon />
                      </span>
                      <span>{standings.length > 0 ? 'Edit Standings' : 'Add Standings'}</span>
                    </Link>
                  </div>
                }
              />

              <DetailSubtitle label={`Stage Standings (${standings.length})`} />

              {standingsError && <ErrorMessage text={standingsError} />}

              <div className="box has-background-info has-text-dark p-2">
                <DataTable
                  columns={standingColumns}
                  rows={standings}
                  getRowKey={(row, idx) => `${row.ship ?? row.ship_name ?? 'row'}-${idx}`}
                  getRowClassName={(row) => getStandingRowClass(row, stage.stage_type)}
                  loading={standingsLoading}
                  emptyMessage="No standings recorded for this stage yet."
                />
              </div>
            </div>
          </>
        )}

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleConfirmDelete}
          title="Delete Stage"
          message={`Are you sure you want to delete "${stage?.stage_name ?? 'this stage'}"? This action cannot be undone.`}
          confirmLabel="Delete Stage"
          cancelLabel="Cancel"
          variant="danger"
          loading={submitting}
        />
      </div>
    </section>
  );
}

export default StageDetail;
