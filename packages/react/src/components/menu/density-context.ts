'use client';

import { createContext } from 'react';
import type { Density } from '../../types.js';

export const MenuDensityContext = createContext<Density>('comfortable');
