import { Database, Fingerprint, Code2, KeyRound, ArrowLeftRight, FileImage, Fish, Ticket, type LucideProps } from 'lucide-react';
import type { DemoId } from '../data/scenario';
const icons = { sql: Database, idor: Fingerprint, xss: Code2, brute: KeyRound, csrf: ArrowLeftRight, upload: FileImage, phishing: Fish, session: Ticket };
export function ScenarioIcon({ id, ...props }: LucideProps & { id: DemoId }) { const Icon = icons[id]; return <Icon {...props} />; }
