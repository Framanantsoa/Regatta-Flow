import { useEffect, useState } from 'react';
import {
  ArrowLeftIcon,
  PencilSquareIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import { ConfirmModal } from '../../components/ui/confirm-modal';
import { DetailField } from '../../components/ui/detail-field';
import { useStages } from '../../hooks/use-stages';
import { formatShortDatetimeEnGB } from '../../utils/stageDate';
import { BackButton, Button } from '../../components/ui/button';
import { Link, useNavigate, useParams } from 'react-router';
import { ErrorMessage } from '../../components/ui/error';
import { DetailHeader } from '../../components/ui/detail-header';

export function StageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { stage, loading, submitting, error, fetchStageById, deleteStage } = useStages();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchStageById(id).catch(() => {});
    }
  }, [id, fetchStageById]);

  const handleConfirmDelete = async () => {
    try {
      await deleteStage(id);
      setIsDeleteModalOpen(false);
      navigate('/stages');
    } catch {
      setIsDeleteModalOpen(false);
    }
  };

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <BackButton to="/stages" backLabel='Back to Stages' />

        {error && <ErrorMessage text={error} />}

        {loading ? (
          <div className="box has-background-white-ter has-text-grey">
            Loading stage details...
          </div>
        ) : !stage ? (
          <div className="notification is-warning is-light">
            Stage not found.
          </div>
        ) : (<>
          <div className="box has-background-white mb-5">
            <DetailHeader
              badge={stage.stage_type}
              title={stage.stage_name}
              subtitle={`Stage #${stage.stage_id} • ${
                stage.season_name || `Season #${stage.season_id}`
              }`}
              actions={
                <div className="buttons">
                  <Link
                    to={`/stages/${stage.stage_id}/edit`}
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
              <h2 className="title is-5 is-italic has-text-grey mb-3">Basic Information</h2>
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

            <hr className="my-4" style={{ backgroundColor: '#edf2f7' }} />

            <div>
              <h2 className="title is-5 is-italic has-text-grey mb-3">Traceability</h2>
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
              title={`Ranking in this stage`}
              subtitle={`${stage.stage_name} • ${
                stage.season_name || `Season #${stage.season_id}`
              }`}
              actions={
                <div className="buttons">
                  <Link
                    to={`/stages/${stage.stage_id}/edit`}
                    className="button is-info is-light"
                  >
                    <span className="icon is-small">
                      <PencilSquareIcon />
                    </span>
                    <span>Edit</span>
                  </Link>
                </div>
              }
            />
          </div>
        </>)}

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
