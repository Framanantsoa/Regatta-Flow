import { useEffect, useMemo, useState } from 'react';
import { ArrowsRightLeftIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { Button } from '../ui/button';
import { usePortDistance } from '../../hooks/use-ports';
import FormSelect from '../form/form-select';

/**
 * Queries `/api/ports/distance?from=A&to=B` via `usePortDistance` and displays
 * distance in NM & km on the right of the port selectors.
 *
 * @param {object} props
 * @param {Array<{ port_id: number, port_name: string, image_url?: string | null }>} props.ports
 */
export function PortDistanceCard({ ports }) {
  const [fromId, setFromId] = useState('');
  const [toId, setToId] = useState('');

  useEffect(() => {
    if (ports.length >= 2 && !fromId && !toId) {
      setFromId(String(ports[0].port_id));
      setToId(String(ports[1].port_id));
    }
  }, [ports, fromId, toId]);

  const { result, loading, error } = usePortDistance(fromId, toId);

  const portOptions = useMemo(
    () =>
      ports.map((port) => ({
        value: String(port.port_id),
        label: port.port_name,
      })),
    [ports]
  );

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const distanceNm = result?.distance != null ? Number(result.distance) : null;
  const distanceKm = distanceNm != null ? (distanceNm * 1.852).toFixed(2) : null;

  return (
    <div className="box has-background-info-light p-4">
      <div className="is-flex is-align-items-center mb-3" style={{ gap: '0.5rem' }}>
        <MapPinIcon
          style={{ width: '1.2rem', height: '1.2rem' }}
          className="has-text-link"
          strokeWidth={2}
          aria-hidden="true"
        />
        <h2 className="title is-5 has-text-link-dark mb-0">
          Distance Calculator
        </h2>
      </div>

      <div className="columns is-vcentered is-multiline is-mobile">
        <div className="column is-12-mobile is-4-tablet is-3-desktop">
          <FormSelect
            id="port-from-select"
            name="fromId"
            label="Starting Port (A)"
            placeholder="Select port"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
            options={portOptions}
          />
        </div>

        <div className="column is-narrow">
          <div className="field">
            <label className="label is-size-7 is-hidden-mobile mb-1" aria-hidden="true">
              &nbsp;
            </label>
            <Button
              variant="secondary"
              size="is-small"
              icon={ArrowsRightLeftIcon}
              onClick={handleSwap}
              title="Swap ports"
            >
              Swap
            </Button>
          </div>
        </div>

        <div className="column is-12-mobile is-4-tablet is-3-desktop">
          <FormSelect
            id="port-to-select"
            name="toId"
            label="Finishing Port (B)"
            placeholder="Select port"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
            options={portOptions}
          />
        </div>

        <div className="column is-12-mobile is-flex-grow-1 has-text-right-tablet">
          {loading && (
            <span className="is-size-7 has-text-info-dark">
              Calculating...
            </span>
          )}

          {!loading && error && (
            <span className="is-size-7 has-text-danger">
              {error}
            </span>
          )}

          {!loading && !error && result && (
            distanceNm != null ? (
              <div>
                <p className="title is-4 has-text-link mb-0">
                  {distanceNm.toFixed(2)} NM
                </p>
                <span className="is-size-7 has-text-grey">
                  {distanceKm} km
                </span>
              </div>
            ) : (
              <span className="tag is-light has-text-grey">
                Distance unavailable
              </span>
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default PortDistanceCard;
