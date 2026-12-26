import { Class } from "./class.js";
import { FEATS, REQUIREMENTS, Character, WEAPON_GROUPS, SKILLS } from "./definitions.js";
import { Skill } from "./skills.js";
import { Enum, Generate } from "./utils.js"

const FEAT_TYPES = new Enum({
    DESCRIPTION: "DESCRIPTION",
    TRAINED:"TRAINED",
})

class FeatRequirement{

    verifyRequirement(){
        switch(this.type){
            case REQUIREMENTS.SKILL:
                Character.Skills[this.key] >= this.value;
        }
            
    }

    constructor(type, key, value){
        this.type = type;
        this.key = key;
        this.value = value;
    }
}

export class FeatManager{
    static FeatEl
    static FeatPoints = 1;
    static SpeciesBonus = 0;
    static FeatsSelected = 0;
    static #pointsEl;
    static FeatsAdded;
    static FeatData = {};

    static async #initialize(){
        const featDict = await fetch("./feats.json").then(response => {
            if(response.ok) return response.json();
            return null;
        });
        let feats = {};
        for(const f in featDict){
            const feat = featDict[f]
            feats[f] = (new Feat(f, feat))
        }
        for(const weapon of [WEAPON_GROUPS.SIMPLE_WEAPONS, WEAPON_GROUPS.ADVANCED_MELEE, WEAPON_GROUPS.LIGHTSABERS]){
            const id = Generate.WeaponProficiencyId(weapon)
            feats[id] = new Feat(id, {
                Description:`Ignore -5 penalty on attack rolls with ${weapon}`,
                Requirements:[]})
        }
        for(const weapon of [WEAPON_GROUPS.PISTOLS, WEAPON_GROUPS.RIFLES, WEAPON_GROUPS.HEAVY]){
            const id = Generate.WeaponProficiencyId(weapon)
            feats[id] = new Feat(id, {
                Description:`Ignore -5 penalty on attack rolls with ${weapon}`,
                 Requirements:[{"type":"HasFeat","key":"Primitive","condition":false,"value":null},]})
        }
        for(const skill of SKILLS){
            const focusId = Generate.SkillFocusId(skill)
            const trainingId = Generate.SkillTrainingId(skill)
            feats[focusId] = new Feat(focusId,{
                Description:`Become trained in the ${skill}.`,
                Requirements:[]
            })
            feats[trainingId] = new Feat(trainingId,{
                Description:`If you are already Trained gain Focus in ${skill}, adding +5.`,
                Requirements:[{"type":"SkillTagged","key":skill,"condition":true,"value":null}]
            })
        }
        this.FeatData = Object.fromEntries(
            Object.entries(feats).sort(([a], [b]) => a.localeCompare(b))
        );
    }
    static initialize(_el, pointEl){
        this.FeatEl = _el;
        this.#pointsEl = pointEl;
        this.#initialize();
    }
    static computePoints(){
        return this.FeatPoints + this.SpeciesBonus - this.FeatsSelected
    }
    static CheckFeats(){
        return this.computePoints() == 0;
    }

    static Update(){
        this.SpeciesBonus = Character.Species.FeatPointsBonus;
        this.#pointsEl.textContent = this.computePoints();
    }

    Update(){
        this.classFeats
        for(let x of this.classFeats){if(x != undefined) x.apply();}
        for(let x of this.speciesFeats){x?.apply();}
        for(let x of this.otherFeats){x?.apply();}
        FeatManager.FeatEl.textContent = this.getFeatsString()
    }

    constructor(){
        this.classFeats = [];
        this.speciesFeats = [];
        this.otherFeats = [];  
    }
    #setFeatsAtr(value){
        let feats = []
        for(const x of value){
            feats.push(new Feat(x, FeatManager.FeatData[x]))
            this.otherFeats.forEach(y => {
                if(y.featId == x)
                    y.unApply();
            })
            const oldLength = this.otherFeats.length
            this.otherFeats = this.otherFeats.filter(y => y.featId != x);
            if(oldLength > this.otherFeats.length)
                FeatManager.FeatsSelected -= 1
        }
        return feats;
    }
    set ClassFeats(value){this.classFeats = this.#setFeatsAtr(value);}
    set SpeciesFeats(value){this.speciesFeats = this.#setFeatsAtr(value);}
    get ClassFeats(){return this.classFeats;};
    get SpeciesFeats(){return this.speciesFeats;};
    
    #primitiveFilter(arr){
        return arr.filter(x => 
            ![FEATS.WEAPON_HEAVY, FEATS.WEAPON_PISTOLS, FEATS.WEAPON_RIFLES].includes(x)
        )
    }

    getFeats(){
        let feats;
        if(this.speciesFeats.includes(FEATS.PRIMITIVE)){
            feats = [
                ...this.#primitiveFilter(this.classFeats), 
                ...this.#primitiveFilter(this.speciesFeats),
                ...this.#primitiveFilter(this.otherFeats)
            ]
        } else {
            feats = [...this.classFeats, ...this.speciesFeats, ...this.otherFeats]
        }
        return feats;
    }
    getFeatsString(){
        const feats = this.getFeats();
        let hasArmor = false;
        let hasWeapon = false;
        let hasFocus = false;
        let hasTraining = false;
        let armor = "Armor Proficiency (";
        let weapon = "Weapon Proficiency (";
        let focus = "Skill Focus (";
        let training = "Skill Training (";
        let string = "";
        for(const f of feats){
            if(f.featId.includes("Skill Training")){
                training += `${f.featId.replace("Skill Training [", "").replace("]", "")}, `
                hasTraining = true;
                continue;
            }
            if(f.featId.includes("Skill Focus")){
                focus += `${f.featId.replace("Skill Focus [", "").replace("]", "")}, `
                hasFocus = true;
                continue;
            }
            if(f.featId.includes("Weapon Proficiency")){
                weapon += `${f.featId.replace("Weapon Proficiency (", "").replace(")", "")}, `
                hasWeapon = true;
                continue;
            }
            if(f.featId.includes("Armor Proficiency")){
                armor += `${f.featId.replace("Armor Proficiency (", "").replace(")", "")}, `
                hasArmor = true;
                continue;
            }
            string += `${f.featId}; `
        }
        if(hasTraining) string += `${training}); `.replace(", )", ")")
        if(hasFocus) string += `${focus}); `.replace(", )", ")")
        if(hasWeapon) string += `${weapon}); `.replace(", )", ")")
        if(hasArmor) string += `${armor}); `.replace(", )", ")")
        return string.trim();
    }
}

export class Requirement{
    //Attribute
    //Condition: ==, >, <,
    //Key: attribute key
    //Value: x

    //SkillValue
    //Condition: ==, >, <
    //Key: skill key
    //Value: x

    //SkillTagged
    //Key: skill
    //Condition: true or false
    //Value; derived from Key, not passed

    //HasFeat
    //Key: featValue
    //Condition: true or false
    //Value; derived from Character.Feats.getFeats()

    //ClassAttribute
    //Condition: ==, >, <
    //Key: attributeKey
    //Value: x

    constructor(type, key, condition, value=null){
        this.type = type;
        this.key = key;
        this.condition = condition;
        this.value = value;
    }
    #checkValue(skill=false, _class=false){
        const dict = (skill) ? Character.Skills : ((_class) ? Character.Class : Character.Stats);
        if(this.value == null)
            throw Error("No value found in value requirement.")
        switch(this.condition){
            case "==":
                return this.value == (dict[this.key]?.value ?? dict[this.key])
            case ">":
                return (dict[this.key]?.value ?? dict[this.key]) > this.value
            case "<":
                return (dict[this.key]?.value ?? dict[this.key]) < this.value
            default:
                throw Error("ValueRequirement FAILED")
        }
    }
    #skillIsTagged(){
        if(typeof this.condition !== "boolean") throw Error("Condition check failed to have boolean condition.")
        return Character.Skills[this.key].tagged == this.condition;
    }
    #hasFeat(){
        if(typeof this.condition !== "boolean") throw Error("Condition check failed to have boolean condition.")
        return Character.Feats.getFeats().some(v => v.featId == this.key) == this.condition;
    }
    #speciesAttribute(){
        if(typeof this.condition !== "boolean") throw Error("Condition check failed to have boolean condition.")
        return (Character.Species[this.key] == this.value) == this.condition;
    }
    Check(){        
        switch(this.type){
            case REQUIREMENTS.ATTRIBUTE:
                return this.#checkValue();
            case REQUIREMENTS.CLASS_ATTRIBUTE:
                return this.#checkValue(false, true);
            case REQUIREMENTS.SKILL_VALUE:
                return this.#checkValue(true, false);
            case REQUIREMENTS.SKILL_TAGGED:
                return this.#skillIsTagged()
            case REQUIREMENTS.HAS_FEAT:
                return this.#hasFeat();
            case REQUIREMENTS.SPECIES_ATTRIBUTE:
                return this.#speciesAttribute();
        }
    }
    #ConditionToString(){
        switch(this.condition){
            case ">":
                return "or greater";
            case "<":
                return "or less"
            case "==":
                return ""
        }
    }
    #DescValue(){
        switch(this.condition){
            case ">":
                return this.value+1
            case "<":
                return this.value-1
            case "==":
                return this.value
        }
    }
    #keyString(){
        if(this.key == "basicAttackBonus"){
            return "Basic Attack Bonus"
        }
        return this.key
    }
    GetString(){
        switch(this.type){
            case REQUIREMENTS.ATTRIBUTE:
            case REQUIREMENTS.SKILL_VALUE:
            case REQUIREMENTS.CLASS_ATTRIBUTE:
                return `${this.#keyString()} is ${this.#DescValue()} ${this.#ConditionToString()}`
            case REQUIREMENTS.SKILL_TAGGED:
                return `${this.key} ${this.condition ? "is" : "is not"} Trained`
            case REQUIREMENTS.HAS_FEAT:
                return `Character ${this.condition ? "has" : "does not have"} ${this.key}`
            case REQUIREMENTS.SPECIES_ATTRIBUTE:
                return `${this.#keyString()} is ${this.#DescValue()} ${this.#ConditionToString()}`
        }
        return null;
    }

}



export class Feat{
    constructor(featId, object=null){
        if(object != null && Object.keys(object).includes("DefenseBonuses"))
            return new DefenseFeat(featId, object.DefenseBonuses, object.Description, object.Requirements)
        if(featId.includes("Skill Focus"))
            return new FocusFeat(featId);
        if(featId.includes("Skill Training"))
            return new TrainingFeat(featId);
        else
            return new DescFeat(featId, object?.Description ?? "", object?.Requirements ?? []);
    }
}

class FeatAbstract{
    constructor(featId, description="", requirements=[]){
        this.featId = featId;
        this.applied = false;
        this.description = description;
        this.requirements = requirements.map(dict => new Requirement(dict.type, dict.key, dict.condition, dict.value));
    }
    checkToApply(){
        if(!this.applied)
            this.apply();
    }
    checkRequirements(){
        return this.requirements.every(r => r?.Check() ?? true) && 
        Character.Feats.getFeats().every(v => v.featId != this.featId)
    }
    apply(){}
    unApply(){}
    [Symbol.toPrimitive](hint){
        return this.featId;
    }
    RequirementsString(){
        if(this.requirements.length < 1)
            return "";
        let strArr = this.requirements.map(r => (r.GetString()));
        return strArr.join("; ");
    }
}
class DescFeat extends FeatAbstract{
    constructor(featId, description="", requirements=[]){
        super(featId, description, requirements);
    }
}

class DefenseFeat extends FeatAbstract{
    constructor(featId, bonusDefenses={"fort":0,"will":0,"ref":0}, description, requirements=[]){
        super(featId, description, requirements);
        this.defenses = bonusDefenses;
    }
    apply(){
        if(this.applied)
            return;
        Character.Class.FeatFortBonus += this.defenses?.fort ?? 0
        Character.Class.FeatWillBonus += this.defenses?.will ?? 0
        Character.Class.FeatRefBonus += this.defenses?.ref ?? 0
        Character.Class.DamageThresholdBonus += this.defenses?.threshold ?? 0
        Character.Class.featFpBonus += this.defenses?.fpBonus ?? 0
        Character.Class.featHpBonus += this.defenses?.hpBonus ?? 0
        Class.UpdateDefenses();
        this.applied = true;
    }
    unApply(){
        if(!this.applied)
            return;
        Character.Class.FeatFortBonus -= this.defenses?.fort ?? 0
        Character.Class.FeatWillBonus -= this.defenses?.will ?? 0
        Character.Class.FeatRefBonus -= this.defenses?.ref ?? 0
        Character.Class.DamageThresholdBonus -= this.defenses?.threshold ?? 0
        Character.Class.featFpBonus -= this.defenses?.fpBonus ?? 0
        Character.Class.featHpBonus -= this.defenses?.hpBonus ?? 0
        Class.UpdateDefenses();
        this.applied = false;
    }
}


class SkillFeat extends FeatAbstract{
    constructor(featId, description, requirements=[]){
        super(featId, description, requirements)
        this.skillId = featId
            .replace("Skill Training [", "")
            .replace("Skill Focus [","")
            .replace("]","").trim()
    }
    apply(){
        Character.Skills[this.skillId].Update();
        Character.Skills[this.skillId].value_element.parentElement.querySelector("input").checked = Character.Skills[this.skillId].tagged
        Skill.Update();
    }
    unApply(){
        Character.Skills[this.skillId].Update();
        Character.Skills[this.skillId].value_element.parentElement.querySelector("input").checked = Character.Skills[this.skillId].tagged
        Skill.Update();
        this.applied = false;
    }
}

export class TrainingFeat extends SkillFeat{
    constructor(featId, description="", requirements=[]){
        super(featId, description)
        this.requirements = [
            new Requirement(REQUIREMENTS.SKILL_TAGGED, this.skillId, false)
        ];
    }
    apply(){
        if(!this.applied){
            const skill = Character.Skills[this.skillId]
            if(skill.tagged)
                skill.untagSkill();
            skill.tagged = true;
            this.applied = true;
        }
        super.apply();
    }
    unApply(){
        if(!this.applied)
            return;
        Character.Skills[this.skillId].tagged = false;
        super.unApply();
    }
}

export class FocusFeat extends SkillFeat{
    constructor(featId, description="", requirements=[]){
        super(featId, description)
        this.requirements = [
            new Requirement(REQUIREMENTS.SKILL_TAGGED, this.skillId, true)
        ]
    }
    apply(){
        if(!this.applied){
            const skill = Character.Skills[this.skillId]
            if(skill.tagged){
                skill.skillFocus = true;
                this.applied = true;
            }
        }
        super.apply();
    }
    unApply(){
        if(!this.applied)
            return;
        Character.Skills[this.skillId].skillFocus = false;
        super.unApply();
    }
}