import { VISIBLE_STAGES } from "@/features/journey-curator/domain/journeyStepCopy";

export const dynamic = "force-dynamic";
export function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, {status:404});
  const frames = [
    ...VISIBLE_STAGES.map((stage,i)=>["run.stage",{runId:"demo",sequence:i+1,stage,status:"RUNNING"}]),
    ["run.terminal",{status:"COMPLETED",outcome:"PROPOSAL"}],
    ["demo.text","비 오는 날에는 서울 서촌을 천천히 걸어보세요. "],
    ["demo.text","기와 아래로 떨어지는 빗소리를 듣다가 따뜻한 실내에서 쉬어 갈 수 있는 두 곳을 골랐어요."],
    ["demo.place", {id:"seochon",title:"서촌 골목",photo:"1-harmony",category:"골목 산책",reason:"필운대로를 따라 낮은 담장과 기와지붕을 바라보며 걸어보세요. 주택가에서는 조용히 걸어 주세요."}],
    ["demo.place", {id:"suseong",title:"상촌재",photo:"5-maru",category:"한옥",reason:"골목을 지나 전통 한옥의 마루와 온돌을 살펴보세요. 방문 전 관람 시간을 확인해 주세요."}],
    ["demo.end",null],
  ];
  let timer: ReturnType<typeof setTimeout>;
  const stream = new ReadableStream({
    start(controller){
      let index=0;
      function next(){
        if(request.signal.aborted)return;
        const [event,data]=frames[index++];
        controller.enqueue(new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        if(index===frames.length) controller.close();
        else timer=setTimeout(next,[0, 1250, 1550, 1300, 1400, 1050, 100, 240, 350, 950][index] ?? 150);
      }
      timer=setTimeout(next,350);
      request.signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
    },
    cancel(){clearTimeout(timer)}
  });
  return new Response(stream,{headers:{"Content-Type":"text/event-stream","Cache-Control":"no-cache, no-transform","X-Accel-Buffering":"no"}});
}
