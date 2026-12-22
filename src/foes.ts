import { hybrids } from './hybrids.ts'
import { elites } from './elites.ts'
import { skirmishers } from './skirmish.ts'
import * as f01 from './foes/01.ts'
import * as f02 from './foes/02.ts'
import * as f03 from './foes/03.ts'
import * as f04 from './foes/04.ts'
import * as f05 from './foes/05.ts'
import * as f06 from './foes/06.ts'
import * as f07 from './foes/07.ts'
import * as f08 from './foes/08.ts'
import * as f09 from './foes/09.ts'
import * as f10 from './foes/10.ts'

export const foes = [f01, f02, f03, f04, f05, f06, f07, f08, f09, f10]
export const roster = [...foes,...hybrids,...elites,...skirmishers]
