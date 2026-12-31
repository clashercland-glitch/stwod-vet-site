const assert=require("node:assert/strict");const {getHours}=require("../assets/hours");
const sundayMorning=getHours(new Date("2027-01-03T05:30:00Z")); // Sunday 08:30 MSK
assert.equal(sundayMorning.today,"Сегодня работаем до 20:00");
assert.equal(sundayMorning.isOpen,false);
assert.match(sundayMorning.status,/09:00/);
const sundayOpen=getHours(new Date("2027-01-03T10:00:00Z"));
assert.equal(sundayOpen.isOpen,true);
const sundayClose=getHours(new Date("2027-01-03T17:00:00Z"));
assert.equal(sundayClose.isOpen,false);assert.match(sundayClose.status,/завтра с 07:00/);
const monday=getHours(new Date("2027-01-04T04:00:00Z"));
assert.equal(monday.today,"Сегодня работаем до 21:00");
assert.equal(monday.isOpen,true);assert.equal(monday.rows[0].today,true);
const saturdayClose=getHours(new Date("2027-01-02T18:00:00Z"));
assert.equal(saturdayClose.isOpen,false);assert.match(saturdayClose.status,/завтра с 09:00/);
assert.equal(monday.rows[6].range,"09:00–20:00");
assert.equal(monday.rows[0].range,"07:00–21:00");
console.log("PASS: Monday, Saturday and Sunday schedule; opening/closing boundaries; week highlighting; Moscow timezone.");
