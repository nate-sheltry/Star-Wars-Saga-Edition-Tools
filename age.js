import { AGE, STATS } from "./definitions.js"
export class Age{
    static [AGE.CHILD] = {
        [STATS.STRENGTH]:-4,
        [STATS.DEXTERITY]:-2,
        [STATS.CONSTITUTION]:-4,
        [STATS.INTELLIGENCE]:-2,
        [STATS.WISDOM]:-2,
        [STATS.CHARISMA]:-2,
    }
    static [AGE.YOUNG_ADULT] = {
        [STATS.STRENGTH]:-1,
        [STATS.DEXTERITY]:-1,
        [STATS.CONSTITUTION]:-1,
        [STATS.INTELLIGENCE]:-1,
        [STATS.WISDOM]:-1,
        [STATS.CHARISMA]:-1,
    }
    static [AGE.ADULT] = {
        [STATS.STRENGTH]:0,
        [STATS.DEXTERITY]:0,
        [STATS.CONSTITUTION]:0,
        [STATS.INTELLIGENCE]:0,
        [STATS.WISDOM]:0,
        [STATS.CHARISMA]:0,
    }
    static [AGE.MIDDLE_AGE] = {
        [STATS.STRENGTH]:-1,
        [STATS.DEXTERITY]:-1,
        [STATS.CONSTITUTION]:-1,
        [STATS.INTELLIGENCE]:1,
        [STATS.WISDOM]:1,
        [STATS.CHARISMA]:1,
    }
    static [AGE.OLD] = {
        [STATS.STRENGTH]:-3,
        [STATS.DEXTERITY]:-3,
        [STATS.CONSTITUTION]:-3,
        [STATS.INTELLIGENCE]:2,
        [STATS.WISDOM]:2,
        [STATS.CHARISMA]:2,
    }
    static [AGE.VENERABLE] = {
        [STATS.STRENGTH]:-6,
        [STATS.DEXTERITY]:-6,
        [STATS.CONSTITUTION]:-6,
        [STATS.INTELLIGENCE]:3,
        [STATS.WISDOM]:3,
        [STATS.CHARISMA]:3,
    }
}