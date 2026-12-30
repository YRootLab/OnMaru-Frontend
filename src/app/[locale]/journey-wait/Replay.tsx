"use client";
import {useEffect,useState} from "react";
import Chat from "@/features/journey-curator/presentation/JourneyChatInterface";
import {applyStageFrame,createProgress,finishProgress,type JourneyProgress} from "@/features/journey-curator/domain/journeyProgress";
import type {JourneyBoard, PlaceResource} from "@/features/journey-curator/types/exploration.types";
const regionRef={type:"REGION",id:"seoul"} as const;
const query="비 오는 날, 서울에서 조용히 걷기 좋은 한옥 골목을 찾아줘";
export default function Replay(){
 const [run,restart]=useState(1);
 const [progress,update]=useState<JourneyProgress|null>(null);
 const [places,show]=useState<(PlaceResource & {reason:string})[]>([]);
 const board:JourneyBoard={title:"서울 서촌",querySummary:query,regionRef,resources:places,legs:[],relations:[],evidence:[],
   candidates:places.map(p=>({placeRef:p.ref,reason:p.reason,evidenceRefs:[],relationRefs:[],constraintChecks:[]}))};
 const [answer,write]=useState("");
 const [state,status]=useState("재생 중");
 useEffect(()=>{
   update(null);write("");show([]);
   if(!run){status("취소됨");return}
   status("재생 중");
   const stream=new EventSource(location.pathname.replace(/\/$/,"")+"/events");
   stream.addEventListener("run.stage",e=>{
     const frame=JSON.parse(e.data);
     const now=Date.now();
     update(old=>applyStageFrame(old??createProgress({runId:"demo",status:"RUNNING",now}),frame,now));
   });
   stream.addEventListener("run.terminal",e=>{
     const terminal=JSON.parse(e.data);
     update(old=>old&&finishProgress(old,{...terminal,engine:null,retryAfterMs:0,errorCode:null}));
   });
   stream.addEventListener("demo.text",e=>write(old=>old+JSON.parse(e.data)));
   stream.addEventListener("demo.place",e=>{
     const {id,title,photo,category,reason}=JSON.parse(e.data);
     const image={url:`/images/about/${photo}.jpg`,alt:"한옥 분위기 예시",sourceName:"온마루 · 시연용 이미지"};
     show(prev=>[...prev,{ref:{type:"PLACE",id:"demo-"+id},regionRef,title,category,reason,
       summary:reason,image,images:[image],address:"서울특별시 종로구",location:null,sourceRefs:[],unavailableFields:[]}]);
   });
   stream.addEventListener("demo.end",()=>{stream.close();status("완료")});
   stream.onerror=()=>{stream.close();status("연결 끊김");update(null)};
   return ()=>stream.close();
 },[run]);
 return <>
 <Chat explorations={[]} activeExplorationId="demo" turns={answer?[{turnId:"demo",runId:null,query,createdAt:"",response:{summary:answer,status:"COMPLETED",outcome:"PROPOSAL",board,proposal:null,clarification:null,error:null}}]:[]}
 pendingQuery={!answer&&state==="재생 중"?query:null}
 progress={progress} loading={false} loadingOlder={false} hasOlderTurns={false} error={null}
 onSelectConversation={()=>restart(n=>n+1)} onLoadOlder={()=>{}} onSend={async()=>false}
 onCancel={async()=>restart(0)}/>
 <div style={{position:"fixed",top:76,right:"5%",zIndex:20,display:"flex",alignItems:"center",gap:12,fontSize:13,padding:"9px 14px",borderRadius:20,background:"white",color:"#384456",boxShadow:"0 2px 12px #10203018"}}>
 <span>SSE 예시 · {state}</span>
 <button type="button" onClick={()=>restart(n=>n+1)}>다시 보기</button>
 </div></>
}
