import type { ModuleDef } from '../lib/types';
import { overviewDef } from './Overview';
import { apertureDef } from './Aperture';
import { shutterDef } from './Shutter';
import { focusDef } from './Focus';
import { focalDef } from './Focal';
import { sensorDef } from './Sensor';

export const REGISTRY: Record<string, ModuleDef> = {
  overview: overviewDef,
  aperture: apertureDef,
  shutter: shutterDef,
  focus: focusDef,
  focal: focalDef,
  sensor: sensorDef,
};
