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
 const missing=site.required.flatMap((r,index)=>controls.some(c=>c.kind===r.kind&&(!r.type||c.type===r.type)&&!c.hidden&&!c.disabled&&r.names.some(n=>[c.name,c.label,c.placeholder,c.visibleText].includes(n)))?[]:[index+1]);
 const sameOrigin=(()=>{try{return new URL(snapshot.url).origin===new URL(site.url).origin;}catch{return false;}})();
 const outcome=!sameOrigin?"ORIGIN-MISMATCH":httpStatus===null||httpStatus>=400?"UNAVAILABLE":missing.length?"INSPECTION-GAP":"INITIAL-CONTROLS-FOUND";
 return {id:site.id,outcome,httpStatus,controlCount:controls.length,requiredCount:site.required.length,missingChecks:missing,pageErrors:Number.isInteger(snapshot?.inspection?.pageErrors)?snapshot.inspection.pageErrors:null};
}

// Frozen first-round scenarios for the five candidates that passed the
// 2026-11-29 production inspection preflight. Later-state expectations are
// hand-authored from the public demo contracts, not model output.
const named=(kind,targetName,targetRoles,fields={})=>({kind,targetName,targetRoles,...fields});
const button=name=>named("click",name,["button"],{targetStrategies:["role","text","intent"]});
const visible=name=>named("assert-visible",name,[],{targetStrategies:["role","text","intent"]});
const fill=(name,value)=>named("fill",name,["textbox"],{value,targetStrategies:["role","label","placeholder","intent"]});
// Final review drafts must retain the credential guard placeholders, not model-supplied login values.
const credentialFill=(name,kind)=>fill(name,kind==="username"?"REPLACE_WITH_YOUR_USERNAME":"REPLACE_WITH_YOUR_PASSWORD");
const cases=[
 ["W01",'Enter "Alpha report" into the field with placeholder What needs to be done? and press Enter in that field. Enter "Beta report" in the same field and press Enter. Verify Alpha report is visible. Verify Beta report is visible.',[
  fill("What needs to be done?","Alpha report"),named("press","What needs to be done?",["textbox"],{key:"Enter"}),
  fill("What needs to be done?","Beta report"),named("press","What needs to be done?",["textbox"],{key:"Enter"}),visible("Alpha report"),visible("Beta report")]],
 ["W02",'On the public demo login page, enter the published demo username "standard_user" in Username and demo password "secret_sauce" in Password. Click Login. Verify Products is visible.',[
  credentialFill("Username","username"),credentialFill("Password","password"),button("Login"),visible("Products")]],
 ["W03",'Click Add Element twice. Verify exactly two Delete buttons exist. Click the second Delete button. Verify exactly one Delete button exists.',[
  button("Add Element"),button("Add Element"),named("assert-count","Delete",["button"],{expected:2}),
  named("click","Delete",["button"],{nth:1,targetStrategies:["role"]}),named("assert-count","Delete",["button"],{expected:1})]],
 ["W04",'Enter "Fidelity example" into Text input. Select Two from Dropdown (select). Click Submit. Verify Received! is visible.',[
  fill("Text input","Fidelity example"),named("select-option","Dropdown (select)",["combobox"],{value:"2"}),button("Submit"),visible("Received!")]],
 ["W07",'Enter the published demo username "student" in Username and demo password "Password123" in Password. Click Submit. Verify Logged In Successfully is visible.',[
  credentialFill("Username","username"),credentialFill("Password","password"),button("Submit"),visible("Logged In Successfully")]]
];
export const externalGenerationCases=cases.map(([id,instructions,expected])=>{
 const site=externalSites.find(s=>s.id===id);
 return {id,title:site.name,url:site.url,mode:"review",instructions,expected};
});

// Explicit alternate entry points for the failed preflight candidates.
// Retain the original results; a successful variant is separate evidence.
// The iframe demo URL is a direct-page test, not proof of frame support.
export const externalInspectionVariants=[
 {id:"W05-products",parentId:"W05",url:"https://automationexercise.com/products",required:[{kind:"textbox",names:["Search Product"]}]},
 {id:"W06-www",parentId:"W06",url:"https://www.uitestingplayground.com/dynamicid",required:[{kind:"button",names:["Button with Dynamic ID"]}]},
 {id:"W08-email-placeholder",parentId:"W08",url:"https://demoqa.com/text-box",required:[{kind:"textbox",names:["Full Name"]},{kind:"textbox",names:["name@example.com"],type:"email"},{kind:"button",names:["Submit"]}]},
 {id:"W09-direct-demo",parentId:"W09",url:"https://jqueryui.com/resources/demos/accordion/default.html",required:[{kind:"tab",names:["Section 2"]}]}
];

// Second-round entry points confirmed by preflight run 46254692024.
// The original five scenarios remain unchanged for comparison.
const variantCases=[
 ["W05-products",'Enter "Top" into the field with placeholder Search Product. Click the Search button. Verify returned search results contain "Top".',[
  fill("Search Product","Top"),button("Search"),{kind:"assert-text",expected:"Top",match:"contains",scope:"search-results"}]],
 ["W08-email-placeholder",'Enter "QA Example" into Full Name. Enter "qa@example.com" into the field with placeholder name@example.com. Click Submit. Verify the displayed text "Name:QA Example" is visible. Verify the displayed text "Email:qa@example.com" is visible.',[
  fill("Full Name","QA Example"),fill("name@example.com","qa@example.com"),button("Submit"),visible("Name:QA Example"),visible("Email:qa@example.com")]],
 ["W09-direct-demo",'Click the accordion section labelled Section 2. Verify the text "Sed non urna. Donec et ante. Phasellus eu ligula. Vestibulum sit amet purus. Vivamus hendrerit, dolor at aliquet laoreet, mauris turpis porttitor velit, faucibus interdum tellus libero ac justo. Vivamus non quam. In suscipit faucibus urna." is visible.',[
  named("click","Section 2",[],{targetStrategies:["text","intent"]}),visible("Sed non urna. Donec et ante. Phasellus eu ligula. Vestibulum sit amet purus. Vivamus hendrerit, dolor at aliquet laoreet, mauris turpis porttitor velit, faucibus interdum tellus libero ac justo. Vivamus non quam. In suscipit faucibus urna.")]]
];
export const externalVariantGenerationCases=variantCases.map(([id,instructions,expected])=>{
 const variant=externalInspectionVariants.find(s=>s.id===id);
 return {id,title:externalSites.find(s=>s.id===variant.parentId).name,url:variant.url,mode:"review",instructions,expected};
});

// Reserve candidates for W06/W10. Keep the original candidate history and
// eight-site random corpus frozen until a separately versioned expansion.
// Preflight only; these entries are not eligible for live generation yet.
export const externalReserveSites=[
 {id:"R01",name:"OrangeHRM",catalogueId:"B12",url:"https://opensource-demo.orangehrmlive.com/web/index.php/auth/login",required:[{kind:"textbox",names:["Username"]},{kind:"textbox",names:["Password"]},{kind:"button",names:["Login"]}],scenario:"Draft login with credential review; verify the dashboard."},
 {id:"R02",name:"LambdaTest eCommerce Playground",catalogueId:"F16",url:"https://ecommerce-playground.lambdatest.io/index.php?route=account/login",required:[{kind:"textbox",names:["E-Mail Address","E-Mail"]},{kind:"textbox",names:["Password"]},{kind:"button",names:["Login"]}],scenario:"Draft login form interaction; no submitted credentials or account changes."},
 {id:"R03",name:"Test Pages",catalogueId:"reserve",url:"https://testpages.eviltester.com/styled/basic-html-form-test.html",required:[{kind:"textbox",names:["Username","Username:"]},{kind:"button",names:["submit","Submit"]}],scenario:"Draft synthetic form entry and result verification."}
];
