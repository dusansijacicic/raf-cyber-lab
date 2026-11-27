import { Database, Fingerprint, KeyRound, ArrowLeftRight, FileImage, Fish, ServerCrash, Wifi, type LucideProps } from 'lucide-react';
import type { DemoId } from '../data/scenario';
const icons = { sql: Database, idor: Fingerprint, brute: KeyRound, upload: FileImage, phishing: Fish, dos: ServerCrash, mitm: Wifi, csrf: ArrowLeftRight };
export function ScenarioIcon({ id, ...props }: LucideProps & { id: DemoId }) { const Icon = icons[id]; return <Icon {...props} />; }
