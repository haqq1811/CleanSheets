import { Terminal } from 'lucide-react';
import { Panel } from './ui';
import GrepRule from './bash/GrepRule';
import SedRule from './bash/SedRule';
import AwkRule from './bash/AwkRule';
import ShellPreview from './bash/ShellPreview';

export default function BashPanel({ rules, onChange, headers, errors, shellCommand }) {
  return (
    <Panel
      title="4. Bash-Style Pipeline (grep, sed, awk)"
      icon={Terminal}
      iconClass="text-amber-400"
      right={<span className="text-[11px] font-mono text-slate-400">Client-side runner</span>}
    >
      <GrepRule rule={rules.grep} onChange={(p) => onChange('grep', p)} error={errors.grep} />
      <SedRule rule={rules.sed} onChange={(p) => onChange('sed', p)} headers={headers} error={errors.sed} />
      <AwkRule rule={rules.awk} onChange={(p) => onChange('awk', p)} headers={headers} />
      <ShellPreview command={shellCommand} />
    </Panel>
  );
}
