import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { ModulesCarouselSection } from '../components/ModulesCarouselSection';
import { SeoHead } from '../components/SeoHead';

type ModuleFilter = 'all' | 'hazard' | 'platform';

function parseTabParam(tab: string | null): ModuleFilter {
  if (tab === 'hazards') return 'hazard';
  if (tab === 'platform') return 'platform';
  return 'all';
}

export const CoveragePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeFilter = parseTabParam(searchParams.get('tab'));

  const handleFilterChange = (nextFilter: ModuleFilter) => {
    if (nextFilter === 'hazard') {
      setSearchParams({ tab: 'hazards' }, { replace: true });
    } else if (nextFilter === 'platform') {
      setSearchParams({ tab: 'platform' }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <>
      <SeoHead
        title="Hazards & Platform Coverage — RoadAware"
        description="Browse six active roadway hazards and five sensing, edge AI, mesh communication, solar power, and cloud modules built by RoadAware."
        path="/coverage"
      />
      <PageHeader
        breadcrumb="Coverage"
        title="Hazards & Platform Stack"
        description="Browse six active highway hazard modules and five sensing, edge AI, mesh, solar, and cloud platform layers."
      />

      <ModulesCarouselSection
        initialFilter={activeFilter}
        onFilterChange={handleFilterChange}
      />
    </>
  );
};
