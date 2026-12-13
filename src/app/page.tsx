import { Toolbar } from '../components/Toolbar';
import { Settings } from '../components/Settings';
import { Classroom } from '../components/Classroom';
import { Dialogs } from '../components/Dialogs';
import { Controller } from '../components/Controller';

export default function Page() {
  return (
    <>
      <Toolbar />
      <div id="workspace">
        <div id="shade" hidden />
        <Settings />
        <Classroom />
      </div>
      <Dialogs />
      <Controller />
    </>
  );
}
