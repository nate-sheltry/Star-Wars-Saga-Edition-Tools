import { Character, STATS, CLASSES, SKILLS } from './definitions.js'
const { PDFDocument } = PDFLib;

const SKILLS_TO_TOTAL_FIELDS_MAP = {
    [SKILLS.ACROBATICS]:"topmostSubform[0].Page2[0].AcrobaticsTotal[0]",
    [SKILLS.CLIMB]:"topmostSubform[0].Page2[0].ClimbTotal[0]",
    [SKILLS.DECEPTION]:"topmostSubform[0].Page2[0].DeceptionTotal[0]",
    [SKILLS.ENDURANCE]:"topmostSubform[0].Page2[0].EnduranceTotal[0]",
    [SKILLS.GATHER_INFORMATION]:"topmostSubform[0].Page2[0].GatherInformationTotal[0]",
    [SKILLS.INITIATIVE]:"topmostSubform[0].Page2[0].InitiativeTotal[0]",
    [SKILLS.JUMP]:"topmostSubform[0].Page2[0].JumpTotal[0]",
    [SKILLS.MECHANICS]:"topmostSubform[0].Page2[0].MechanicsTotal[0]",
    [SKILLS.PERCEPTION]:"topmostSubform[0].Page2[0].PerceptionTotal[0]",
    [SKILLS.PERSUASION]:"topmostSubform[0].Page2[0].PersuasionTotal[0]",
    [SKILLS.PILOT]:"topmostSubform[0].Page2[0].PilotTotal[0]",
    [SKILLS.RIDE]:"topmostSubform[0].Page2[0].RideTotal[0]",
    [SKILLS.STEALTH]:"topmostSubform[0].Page2[0].StealthTotal[0]",
    [SKILLS.SURVIVAL]:"topmostSubform[0].Page2[0].SurvivalTotal[0]",
    [SKILLS.SWIM]:"topmostSubform[0].Page2[0].SwimTotal[0]",
    [SKILLS.TREAT_INJURY]:"topmostSubform[0].Page2[0].TreatInjuryTotal[0]",
    [SKILLS.USE_COMPUTER]:"topmostSubform[0].Page2[0].UseComputerTotal[0]",
    [SKILLS.USE_THE_FORCE]:"topmostSubform[0].Page2[0].UseForceTotal[0]",
}
const SKILLS_TO_TRAINED_FIELDS_MAP = {
    [SKILLS.ACROBATICS]:"topmostSubform[0].Page2[0].RadioButtonList[0]",
    [SKILLS.CLIMB]:"topmostSubform[0].Page2[0].RadioButtonList[1]",
    [SKILLS.DECEPTION]:"topmostSubform[0].Page2[0].RadioButtonList[19]",
    [SKILLS.ENDURANCE]:"topmostSubform[0].Page2[0].RadioButtonList[14]",
    [SKILLS.GATHER_INFORMATION]:"topmostSubform[0].Page2[0].RadioButtonList[15]",
    [SKILLS.INITIATIVE]:"topmostSubform[0].Page2[0].RadioButtonList[16]",
    [SKILLS.JUMP]:"topmostSubform[0].Page2[0].RadioButtonList[17]",
    [SKILLS.MECHANICS]:"topmostSubform[0].Page2[0].RadioButtonList[3]",
    [SKILLS.PERCEPTION]:"topmostSubform[0].Page2[0].RadioButtonList[4]",
    [SKILLS.PERSUASION]:"topmostSubform[0].Page2[0].RadioButtonList[5]",
    [SKILLS.PILOT]:"topmostSubform[0].Page2[0].RadioButtonList[6]",
    [SKILLS.RIDE]:"topmostSubform[0].Page2[0].RadioButtonList[7]",
    [SKILLS.STEALTH]:"topmostSubform[0].Page2[0].RadioButtonList[8]",
    [SKILLS.SURVIVAL]:"topmostSubform[0].Page2[0].RadioButtonList[9]",
    [SKILLS.SWIM]:"topmostSubform[0].Page2[0].RadioButtonList[10]",
    [SKILLS.TREAT_INJURY]:"topmostSubform[0].Page2[0].RadioButtonList[11]",
    [SKILLS.USE_COMPUTER]:"topmostSubform[0].Page2[0].RadioButtonList[12]",
    [SKILLS.USE_THE_FORCE]:"topmostSubform[0].Page2[0].RadioButtonList[13]",
}

export async function fillPdf(){
    const bytes = await fetch('./Character_Sheet.pdf').then(r => r.arrayBuffer());
    const pdfDoc = await PDFDocument.load(bytes);

    const form = pdfDoc.getForm();
    form.getTextField("topmostSubform[0].Page1[0].Name[0]").setText(Character.Name)
    form.getTextField("topmostSubform[0].Page1[0].Gender[0]").setText(Character.Gender)
    form.getTextField("topmostSubform[0].Page1[0].Class[0]").setText(`${Character.Class.classId} (${Character.Class.hitDie})`);
    form.getTextField("topmostSubform[0].Page1[0].Level[0]").setText("1");
    form.getTextField("topmostSubform[0].Page1[0].Species[0]").setText(Character.Species.speciesId);
    form.getTextField("topmostSubform[0].Page1[0].Age[0]").setText(document.querySelector("#ages").value);
    form.getTextField("topmostSubform[0].Page1[0].HitPoints[0]").setText(`${Character.Class.hitpoints()}`);
    form.getTextField("topmostSubform[0].Page1[0].Speed[0]").setText(`${Character.Species.speed}`);
    form.getTextField("topmostSubform[0].Page1[0].ForcePoints[0]").setText(`${Character.Class.forcepoints()}`)
    form.getTextField("topmostSubform[0].Page1[0].Initiative[0]").setText(`${Character.Skills[SKILLS.INITIATIVE].computeSkill()}`);
    form.getTextField("topmostSubform[0].Page1[0].Perception[0]").setText(`${Character.Skills[SKILLS.PERCEPTION].computeSkill()}`);
    form.getTextField("topmostSubform[0].Page1[0].BaseAttack[0]").setText(`${Character.Class.basicAttackBonus}`);

    form.getTextField("topmostSubform[0].Page1[0].Fortitude[0]").setText(`${Character.Class.fortitude()}`);
    form.getTextField("topmostSubform[0].Page1[0].LevelOrArmorFort[0]").setText(`1`);
    form.getTextField("topmostSubform[0].Page1[0].ClassBonusFort[0]").setText(`${Character.Class.ClassFortBonus}`);
    form.getTextField("topmostSubform[0].Page1[0].MiscFortitude[0]").setText(`${Character.Class.SpeciesFortBonus}`);
    form.getTextField("topmostSubform[0].Page1[0].ReflexBonus[0]").setText(`${Character.Class.reflex()+1}`);
    form.getTextField("topmostSubform[0].Page1[0].LevelOrArmorReflex[0]").setText(`1`);
    form.getTextField("topmostSubform[0].Page1[0].ClassBonusReflex[0]").setText(`${Character.Class.ClassRefBonus}`);
        form.getTextField("topmostSubform[0].Page1[0].MiscReflex[0]").setText(`${Character.Class.SpeciesRefBonus}`);
    form.getTextField("topmostSubform[0].Page1[0].NumericField3[0]").setText(`${Character.Class.will()}`);
    form.getTextField("topmostSubform[0].Page1[0].LevelOrArmorWill[0]").setText(`1`);
    form.getTextField("topmostSubform[0].Page1[0].ClassBonusWill[0]").setText(`${Character.Class.ClassWillBonus}`);
        form.getTextField("topmostSubform[0].Page1[0].MiscWill[0]").setText(`${Character.Class.SpeciesWillBonus}`);
    
    STATS.forEach(stat => {
        if(stat == STATS.DEXTERITY)
            form.getTextField(`topmostSubform[0].Page1[0].Devterity[0]`).setText(`${Character.Stats[stat].value}`);
        else
            form.getTextField(`topmostSubform[0].Page1[0].${stat}[0]`).setText(`${Character.Stats[stat].value}`);
    });
    form.getFields().filter(f => f.getName().includes("StrModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.STRENGTH].Modifier()}`)
    })
    form.getFields().filter(f => f.getName().includes("DexModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.DEXTERITY].Modifier()}`)
    })
    form.getFields().filter(f => f.getName().includes("ConModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.CONSTITUTION].Modifier()}`)
    })
    form.getFields().filter(f => f.getName().includes("IntModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.INTELLIGENCE].Modifier()}`)
    })
    form.getFields().filter(f => f.getName().includes("WisdomModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.WISDOM].Modifier()}`)
    })
    form.getFields().filter(f => f.getName().includes("CharismaModifier")).forEach(field => {
        field.setText(`${Character.Stats[STATS.CHARISMA].Modifier()}`)
    })
    SKILLS.forEach(skill => {
        if(skill.includes("Knowledge"))
            return;
        if(Character.Skills[skill].tagged){
            const radioBtn = form.getRadioGroup(SKILLS_TO_TRAINED_FIELDS_MAP[skill])
            radioBtn.select(radioBtn.getOptions()[0])
        }
        if(Character.Skills[skill].skillFocus){
            const field = form.getTextField(`topmostSubform[0].Page2[0].${skill.replace(" the ","").replace(" ","")}Focus[0]`)
            field.setText(`+5`);
        }
        form.getTextField(SKILLS_TO_TOTAL_FIELDS_MAP[skill]).setText(`${Character.Skills[skill].computeSkill()}`)
    });
    form.getTextField("topmostSubform[0].Page2[0].Feats[0]").setText(Character.Feats.getFeatsString())
    form.getTextField("topmostSubform[0].Page2[0].Languages[0]").setText(Character.Species.languages.join(", "))

    form.getTextField("topmostSubform[0].Page2[0].Credits[0]").setText(Character.Class.credits.replace(" ",""));
    form.updateFieldAppearances();

    const filled = await pdfDoc.save()
    const blob = new Blob([filled], {type: "application/pdf"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Character_Sheet_Filled_${Character.Name}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}