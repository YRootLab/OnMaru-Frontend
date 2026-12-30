import { VISIBLE_STAGES } from "@/features/journey-curator/domain/journeyStepCopy";

export const dynamic = "force-dynamic";
export function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response(null, {status:404});
  const frames = [
    ...VISIBLE_STAGES.map((stage,i)=>["run.stage",{runId:"demo",sequence:i+1,stage,status:"RUNNING"}]),
    ["run.terminal",{status:"COMPLETED",outcome:"PROPOSAL"}],
    ...["비 오는 날에는 서울 서촌을 천천히 걸어보세요. ",
      "경복궁역에서 출발해 필운대로 쪽으로 걸으면 낮은 기와지붕과 골목이 이어져요.\n\n",
      "비가 굵어지면 통인시장 아케이드에서 잠시 쉬어 가도 좋아요."].map(text=>["demo.text",text]),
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
        else timer=setTimeout(next,index<6?2400:700);
      }
      timer=setTimeout(next,1300);
      request.signal.addEventListener("abort",()=>clearTimeout(timer),{once:true});
    },
    cancel(){clearTimeout(timer)}
  });
  return new Response(stream,{headers:{"Content-Type":"text/event-stream","Cache-Control":"no-cache, no-transform","X-Accel-Buffering":"no"}});
}
