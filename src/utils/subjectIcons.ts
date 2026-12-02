import {
  Bug,
  Droplets,
  FlaskConical,
  Layers,
  Microscope,
  Scale,
  ShieldPlus,
  Worm,
  type LucideIcon,
} from 'lucide-react';
import { SubjectId } from '../types/reviewer';

export const SUBJECT_ICONS: Record<SubjectId, LucideIcon> = {
  chem: FlaskConical,
  hema: Droplets,
  cm: Microscope,
  micro: Bug,
  ibb: ShieldPlus,
  histo: Layers,
  para: Worm,
  law: Scale,
};
