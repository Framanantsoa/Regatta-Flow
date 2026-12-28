import { Outlet, Route, Routes } from 'react-router';
import { Template } from './layouts/template.jsx';
import { NotFound } from './pages/not-found.jsx';
import Home from './pages/home.jsx';
import { PortList } from './pages/port-list.jsx';
import SeasonList from './pages/season-list.jsx';
import PointList from './pages/point-list.jsx';
import StageList from './pages/stages/stage-list.jsx';
import StageForm from './pages/stages/stage-form.jsx';
import StageDetail from './pages/stages/stage-detail.jsx';
import CrewList from './pages/crews/crew-list.jsx';
import CrewDetail from './pages/crews/crew-detail.jsx';
import CrewForm from './pages/crews/crew-form.jsx';
import StandingForm from './pages/standings/standing-form.jsx';
import Statistics from './pages/statistics.jsx';

function AppLayout() {
  return (
    <Template><Outlet /></Template>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path='/ports' element={<PortList />} />
        <Route path='/seasons' element={<SeasonList />} />
        <Route path='/rules' element={<PointList />} />

        <Route path="/stages" element={<StageList />} />
        <Route path="/stages/new" element={<StageForm />} />
        <Route path="/stages/:id" element={<StageDetail />} />
        <Route path="/stages/:id/edit" element={<StageForm />} />

        <Route path="/crews" element={<CrewList />} />
        <Route path="/crews/new" element={<CrewForm />} />
        <Route path="/crews/:id" element={<CrewDetail />} />
        <Route path="/crews/:id/edit" element={<CrewForm />} />

        <Route path="/stages/:id/standings" element={<StandingForm />} />

        <Route path="/statistics" element={<Statistics />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}


export default App
