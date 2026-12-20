export type Project = { id:string; title:string; type:string; location:string; image:string; year:string; description:string };
export const projects: Project[] = [
 { id:"01", title:"Lifting for a growing skyline", type:"Mobile cranes", location:"Cairo, Egypt", image:"/images/project-01.jpg", year:"2025", description:"Mobile lifting equipment supporting complex construction work across a fast changing city." },
 { id:"02", title:"Keeping city services moving", type:"Municipal fleet", location:"Egypt", image:"/images/project-02.jpg", year:"2024", description:"Purpose built collection and road maintenance vehicles supporting essential local services." },
 { id:"03", title:"A safer lift at the worksite", type:"Truck equipment", location:"Greater Cairo", image:"/images/project-03.jpg", year:"2024", description:"Truck mounted equipment configured to help crews work efficiently in active sites." },
 { id:"04", title:"Equipment ready for response", type:"Fire & rescue", location:"Egypt", image:"/images/project-04.jpg", year:"2023", description:"Specialist emergency response equipment for teams protecting people and infrastructure." },
];
