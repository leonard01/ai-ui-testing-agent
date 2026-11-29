// Candidate set drawn from the existing public demo/acceptance catalogue.
// These are initial-page expectations, not a claim of current availability.
export const externalSites = [
 {id:"W01",name:"TodoMVC",catalogueId:"F05",url:"https://demo.playwright.dev/todomvc/",required:[{kind:"textbox",names:["What needs to be done?"]}],scenario:"Add and verify two named tasks; exercise item identity."},
 {id:"W02",name:"SauceDemo",catalogueId:"F10",url:"https://www.saucedemo.com/",required:[{kind:"textbox",names:["Username"]},{kind:"textbox",names:["Password"]},{kind:"button",names:["Login"]}],scenario:"Draft login and add one named demo product to cart; no checkout."},
 {id:"W03",name:"The Internet",catalogueId:"F11",url:"https://the-internet.herokuapp.com/add_remove_elements/",required:[{kind:"button",names:["Add Element"]}],scenario:"Add two elements, remove the second, verify the count."},
 {id:"W04",name:"Selenium Web Form",catalogueId:"F13",url:"https://www.selenium.dev/selenium/web/web-form.html",required:[{kind:"textbox",names:["Text input"]},{kind:"select",names:["Dropdown (select)"]},{kind:"button",names:["Submit"]}],scenario:"Fill synthetic text, select option, submit and assert the resulting message."},
 {id:"W05",name:"Automation Exercise",catalogueId:"F15",url:"https://automationexercise.com/",required:[{kind:"link",names:["Products"]}],scenario:"Open products, search a named product term and assert returned results."},
 {id:"W06",name:"UI Testing Playground",catalogueId:"B01",url:"https://uitestingplayground.com/dynamicid",required:[{kind:"button",names:["Button with Dynamic ID"]}],scenario:"Click the dynamically identified control, then verify visibility."},
 {id:"W07",name:"Practice Test Automation",catalogueId:"B02",url:"https://practicetestautomation.com/practice-test-login/",required:[{kind:"textbox",names:["Username"]},{kind:"textbox",names:["Password"]},{kind:"button",names:["Submit"]}],scenario:"Draft published demo login and verify the success page; no execution."},
 {id:"W08",name:"DemoQA",catalogueId:"B03",url:"https://demoqa.com/text-box",required:[{kind:"textbox",names:["Full Name"]},{kind:"textbox",names:["Email"]},{kind:"button",names:["Submit"]}],scenario:"Fill synthetic form data and verify displayed values."},
 {id:"W09",name:"jQuery UI",catalogueId:"B04",url:"https://jqueryui.com/accordion/",required:[{kind:"tab",names:["Section 2"]}],scenario:"Open accordion section and verify panel; record frame/snapshot limitations if not observable."},
 {id:"W10",name:"Bootstrap",catalogueId:"B07",url:"https://getbootstrap.com/docs/5.3/components/modal/",required:[{kind:"button",names:["Launch demo modal"]}],scenario:"Open demo modal, verify its title and close; record inspection truncation if present."}
];

// Only predefined expectation names, bounded counts and fixed status codes
// may enter public diagnostics. Never serialize arbitrary snapshot text.
export function checkExternalSiteSnapshot(site,snapshot){
 const status=snapshot?.inspection?.mainDocumentStatus;
 const httpStatus=Number.isInteger(status)&&status>=100&&status<=599?status:null;
 const controls=Array.isArray(snapshot?.controls)?snapshot.controls:[];
 const missing=site.required.flatMap((r,index)=>controls.some(c=>c.kind===r.kind&&!c.hidden&&!c.disabled&&r.names.some(n=>[c.name,c.label,c.placeholder,c.visibleText].includes(n)))?[]:[index+1]);
 const sameOrigin=(()=>{try{return new URL(snapshot.url).origin===new URL(site.url).origin;}catch{return false;}})();
 const outcome=!sameOrigin?"ORIGIN-MISMATCH":httpStatus===null||httpStatus>=400?"UNAVAILABLE":missing.length?"INSPECTION-GAP":"INITIAL-CONTROLS-FOUND";
 return {id:site.id,outcome,httpStatus,controlCount:controls.length,requiredCount:site.required.length,missingChecks:missing,pageErrors:Number.isInteger(snapshot?.inspection?.pageErrors)?snapshot.inspection.pageErrors:null};
}
