import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { CheckIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { BackButton, Button } from '../../components/ui/button';
import { ErrorMessage } from '../../components/ui/error';
import FormInput from '../../components/form/form-input';
import FormSelect from '../../components/form/form-select';
import { useStages } from '../../hooks/use-stages';
import { useStandings } from '../../hooks/use-standings';

const RACE_STATUS_OPTIONS = [
  { value: 'FINISHED', label: 'FINISHED' },
  { value: 'DNF', label: 'DNF' },
  { value: 'DNS', label: 'DNS' },
  { value: 'DSQ', label: 'DSQ' },
];

const DEFAULT_ELAPSED_TIME = '00:00:00.000';

function normalizeToTimeInputValue(value) {
  if (!value) return DEFAULT_ELAPSED_TIME;
  const trimmed = String(value).trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?$/);
  if (!match) return DEFAULT_ELAPSED_TIME;

  const [, hh, mm, ss, ms = '0'] = match;
  return `${hh.padStart(2, '0')}:${mm.padStart(2, '0')}:${ss.padStart(2, '0')}.${ms.padEnd(3, '0')}`;
}

function createEmptyRow(shipId = '') {
  return {
    ship_id: shipId ? String(shipId) : '',
    elapsed_times: DEFAULT_ELAPSED_TIME,
    race_status: 'FINISHED',
  };
}

export function StandingForm() {
   const params = useParams();
   const stageId = params.stageId ?? params.id;
   const navigate = useNavigate();

   const {
      stage,
      standings,
      loading: stageLoading,
      standingsLoading,
      fetchStageById,
      fetchStageStandings,
   } = useStages();

   const {
      eligibleShips,
      loadingEligible,
      submitting,
      error,
      fieldErrors,
      fetchEligibleShips,
      createStandings,
      updateStandings,
   } = useStandings();

   const [rows, setRows] = useState([createEmptyRow()]);
   const [localError, setLocalError] = useState('');
   const [initializedFromExisting, setInitializedFromExisting] = useState(false);

   const isEdit = standings.length > 0;

   useEffect(() => {
      setInitializedFromExisting(false);
      if (!stageId) return;

      fetchStageById(stageId).catch(() => {});
      fetchEligibleShips(stageId).catch(() => {});
      fetchStageStandings(stageId).catch(() => {});
   }, [stageId, fetchStageById, fetchEligibleShips, fetchStageStandings]);

   useEffect(() => {
      if (standingsLoading || initializedFromExisting) return;

      if (standings.length > 0) {
         setRows(
         standings.map((item) => {
            const status = item.status ?? item.race_status ?? 'FINISHED';
            return {
               ship_id: item.ship_id ? String(item.ship_id) : '',
               elapsed_times:
               status === 'FINISHED'
                  ? normalizeToTimeInputValue(item.elapsed_times)
                  : '',
               race_status: status,
            };
         })
         );
         setInitializedFromExisting(true);
      } else if (!loadingEligible && eligibleShips.length > 0) {
         setRows(eligibleShips.map((ship) => createEmptyRow(ship.ship_id)));
         setInitializedFromExisting(true);
      }
   }, [
      standings,
      standingsLoading,
      loadingEligible,
      eligibleShips,
      initializedFromExisting,
   ]);

   const shipById = useMemo(() => {
      const map = new Map();
      for (const ship of eligibleShips) {
         map.set(Number(ship.ship_id), ship);
      }
      return map;
   }, [eligibleShips]);

   const handleRowChange = (index, field, value) => {
      setLocalError('');
      setRows((prev) =>
         prev.map((row, idx) => {
            if (idx !== index) return row;
            const nextRow = { ...row, [field]: value };
            if (field === 'race_status') {
               nextRow.elapsed_times =
                  value === 'FINISHED' ? DEFAULT_ELAPSED_TIME : '';
            }
            return nextRow;
         })
      );
  };

   const handleAddRow = () => {
      setLocalError('');
      const selectedIds = new Set(rows.map((r) => String(r.ship_id)).filter(Boolean));
      const nextAvailableShip = eligibleShips.find(
         (ship) => !selectedIds.has(String(ship.ship_id))
      );
      setRows((prev) => [
         ...prev,
         createEmptyRow(nextAvailableShip ? nextAvailableShip.ship_id : ''),
      ]);
   };

   const handleRemoveRow = (index) => {
      setLocalError('');
      setRows((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== index) : prev));
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setLocalError('');

      const validRows = rows.filter((r) => r.ship_id !== '');
      if (validRows.length === 0) {
         setLocalError('Add at least one ship entry before saving standings.');
         return;
      }

      const seenShipIds = new Set();
      for (const row of validRows) {
         if (seenShipIds.has(row.ship_id)) {
            setLocalError('Each ship can appear only once in a stage ranking.');
            return;
         }
         seenShipIds.add(row.ship_id);

         if (row.race_status === 'FINISHED' && !row.elapsed_times.trim()) {
            setLocalError('Elapsed time is required for ships with FINISHED status.');
            return;
         }
      }

      const rankingPayload = validRows.map((row) => ({
         ship_id: Number(row.ship_id),
         elapsed_times: row.race_status === 'FINISHED'
            ? normalizeToTimeInputValue(row.elapsed_times) : null,
         race_status: row.race_status,
      }));

      try {
         if (isEdit) {
            await updateStandings(stageId, rankingPayload);
         } else {
            await createStandings({
               stage_id: Number(stageId),
               ranking: rankingPayload,
            });
         }
         navigate(`/stages/${stageId}`);
      } 
      catch { }
   };

   const isLoadingData = stageLoading || standingsLoading || loadingEligible;
   const backPath = stageId ? `/stages/${stageId}` : '/stages';

   return (
      <section className="section py-5 px-0">
         <div className="container">
            <div className="columns is-centered">
               <div className="column is-11-tablet is-10-desktop is-9-widescreen">
                  <BackButton to={backPath} backLabel="Back to Stage Detail" />

                  <div className="mb-5">
                     <span className="tag is-info is-light is-rounded has-text-weight-semibold mb-2">
                        {stage?.stage_type ?? 'STAGE'} • STANDINGS
                     </span>
                     <h1 className="title is-3 has-text-info mb-1">
                        {isEdit ? `Edit Stage Standings #${stageId}` : `Record Stage Standings #${stageId}`}
                     </h1>
                     <p className="has-text-grey">
                        {stage
                           ? `${stage.stage_name} (${stage.season_name})`
                           : 'Enter ship finish status and elapsed times (HH:mm:ss.SSS).'}
                     </p>
                  </div>

                  {(error || localError) && (
                     <ErrorMessage text={localError || error} />
                  )}

                  <form onSubmit={handleSubmit} className="box has-background-white">
                     <div className="is-flex is-justify-content-space-between is-align-items-center mb-4">
                        <div>
                           <h2 className="title is-5 mb-1">Ranking Entries ({rows.length})</h2>
                           <p className="help has-text-grey">
                              {eligibleShips.length} eligible ship(s) available for this stage.
                           </p>
                        </div>

                        <Button
                           type="button"
                           variant="info"
                           size="is-small"
                           icon={PlusIcon}
                           onClick={handleAddRow}
                           disabled={submitting || isLoadingData}
                        >
                           Add Ship Row
                        </Button>
                     </div>

                     {isLoadingData ? (
                        <div className="box has-background-white-ter has-text-grey">
                           Loading stage and eligible ships...
                        </div>
                     ) : (
                        rows.map((row, index) => {
                           const usedByOtherRows = new Set(
                              rows.filter((_, idx) => idx !== index)
                                 .map((r) => String(r.ship_id))
                                 .filter(Boolean)
                           );

                           const currentShip = shipById.get(Number(row.ship_id));
                           const rowShipOptions = eligibleShips
                              .filter((ship) => !usedByOtherRows.has(String(ship.ship_id)))
                              .map((ship) => ({
                                 value: ship.ship_id,
                                 label: `${ship.ship_name} (#${ship.ship_id} • Club #${ship.club_id})`,
                              }));

                           if (row.ship_id &&
                            !rowShipOptions.some((opt) => String(opt.value) === String(row.ship_id))
                           ) {
                              rowShipOptions.unshift({
                                 value: Number(row.ship_id),
                                 label: currentShip
                                    ? `${currentShip.ship_name} (#${currentShip.ship_id} • Club #${currentShip.club_id})`
                                    : `Ship #${row.ship_id}`,
                              });
                           }

                           const isFinished = row.race_status === 'FINISHED';

                           return (
                              <div key={`standing-row-${index}`}
                                 className="box has-background-light p-4 mb-3"
                              >
                                 <div className="columns is-multiline is-vcentered">
                                    <div className="column is-5-tablet">
                                       <FormSelect
                                          id={`ship_id_${index}`}
                                          name={`ranking[${index}].ship_id`}
                                          label={`Ship #${index + 1}`}
                                          placeholder="Select an eligible ship"
                                          value={row.ship_id}
                                          onChange={(e) => handleRowChange(index, 'ship_id', e.target.value)}
                                          options={rowShipOptions}
                                          error={fieldErrors[`ranking[${index}].ship_id`]}
                                          disabled={submitting}
                                          required
                                       />
                                    </div>

                                    <div className="column is-3-tablet">
                                       <FormSelect
                                          id={`race_status_${index}`}
                                          name={`ranking[${index}].race_status`}
                                          label="Race Status"
                                          value={row.race_status}
                                          onChange={(e) => handleRowChange(index, 'race_status', e.target.value)}
                                          options={RACE_STATUS_OPTIONS}
                                          error={fieldErrors[`ranking[${index}].race_status`]}
                                          disabled={submitting}
                                          required
                                       />
                                    </div>

                                    <div className="column is-3-tablet">
                                       <FormInput
                                          id={`elapsed_times_${index}`}
                                          name={`ranking[${index}].elapsed_times`}
                                          label="Elapsed Time"
                                          type="time"
                                          step="0.001"
                                          value={row.elapsed_times}
                                          onChange={(e) => handleRowChange(index, 'elapsed_times', e.target.value)}
                                          error={fieldErrors[`ranking[${index}].elapsed_times`]}
                                          disabled={submitting || !isFinished}
                                          required={isFinished}
                                       />
                                    </div>

                                    <div className="column is-1-tablet has-text-right">
                                       <Button
                                          type="button"
                                          variant="danger"
                                          size="is-small"
                                          icon={TrashIcon}
                                          onClick={() => handleRemoveRow(index)}
                                          disabled={submitting || rows.length <= 1}
                                          title="Remove row"
                                       />
                                    </div>
                                 </div>
                              </div>
                           );
                        })
                     )}

                     <div className="field is-grouped is-justify-content-flex-end mt-5">
                        <div className="control">
                           <Link to={backPath} className="button is-light">Cancel</Link>
                        </div>
                        <div className="control">
                           <Button
                              type="submit"
                              variant="primary"
                              icon={CheckIcon}
                              loading={submitting}
                              disabled={isLoadingData}
                           >
                           {isEdit ? 'Save Standings' : 'Create Standings'}
                           </Button>
                        </div>
                     </div>
                  </form>
               </div>
            </div>
         </div>
      </section>
   );
}

export default StandingForm;
