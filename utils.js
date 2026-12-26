export class Enum {
    #entries;
    constructor(definition) {
        this.#entries = Object.freeze(Object.entries(definition).map(e => Object.freeze(e)))
        Object.assign(this, definition)
        Object.freeze(this);
    }
    *[Symbol.iterator](){
        for (const [,value] of this.#entries) yield value;
    }
    forEach(callback, thisArg){
        this.#entries.forEach(([key, value], index) => {
            callback.call(thisArg, value, key, this, index)
        })
    }
}
export class Generate{
    static SkillFocusId(skill_id){
        return `Skill Focus [${skill_id}]`;
    }
    static SkillTrainingId(skill_id){
        return `Skill Training [${skill_id}]`;
    }
    static WeaponProficiencyId(WeaponId){
        return `Weapon Proficiency (${WeaponId})`
    }
}
