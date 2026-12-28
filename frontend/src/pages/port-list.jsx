import { useMemo, useState } from 'react';
import { EyeIcon } from '@heroicons/react/24/outline';
import { Button } from '../components/ui/button';
import { InfoModal } from '../components/ui/info-modal';
import DataTable from '../components/table/data-table';
import PortDistanceCard from '../components/card/port-distance-card';
import { usePorts } from '../hooks/use-ports';
import { ErrorMessage } from '../components/ui/error';
import { TabTitle } from '../components/table/table-title';

export function PortList() {
  const { ports, loading, error } = usePorts();
  const [selectedPort, setSelectedPort] = useState(null);

  const columns = useMemo(() => [
    {
      key: 'port_id', label: '#', width: '4.5rem',
      render: (port) => (
        <span className="has-text-weight-semibold has-text-dark">{port.port_id}</span>
      ),
    },
    {
      key: 'preview', label: 'Preview', width: '6rem',
      render: (port) =>
        port.image_url ? (
          <figure className="image is-48x48 m-0">
            <img
              src={port.image_url}
              alt={port.port_name}
              style={{ objectFit: 'cover', borderRadius: '6px' }}
            />
          </figure>
        ) : (
          <span className="tag is-light is-size-7">No image</span>
        ),
    },
    {
      key: 'port_name', label: 'Port / Pier Name',
      render: (port) => (
        <span className="has-text-weight-semibold has-text-link-dark">
          {port.port_name}
        </span>
      ),
    },
    {
      key: 'actions', label: 'Details', align: 'right', width: '8.5rem',
      render: (port) => (
        <Button
          variant="secondary"
          size="is-small"
          icon={EyeIcon}
          onClick={() => setSelectedPort(port)}
        >
          View
        </Button>
      ),
    },
  ], []);

  const modalDetails = useMemo(() => {
    if (!selectedPort) return [];

    return [
      { label: 'Port ID', value: `#${selectedPort.port_id}` },
    ];
  }, [selectedPort]);

  return (
    <section className="section py-5 px-0">
      <div className="container">
        <TabTitle
         badgeText='Course & Waypoints'
         title='Ports & Piers' 
         subtitle='Registered start and finish docks along the course, with live leg distance lookups.'
        />

        {error && <ErrorMessage text={error} />}

        <div className="box has-background-info has-text-dark p-2 mb-5">
          <DataTable
            columns={columns}
            rows={ports}
            getRowKey={(port) => port.port_id}
            loading={loading}
            emptyMessage="No ports registered yet."
          />
        </div>

        <PortDistanceCard ports={ports} />

        <InfoModal
          isOpen={Boolean(selectedPort)}
          onClose={() => setSelectedPort(null)}
          title={selectedPort?.port_name ?? 'Port Details'}
          subtitle="Waypoint Info"
          imageUrl={selectedPort?.image_url}
          imageAlt={selectedPort?.port_name ?? 'Port photo'}
          details={modalDetails}
        />
      </div>
    </section>
  );
}

export default PortList;
