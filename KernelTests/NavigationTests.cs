using System;
using System.Linq;
using System.Collections.Generic;
using HollowCrown.Client;

public static class NavigationTests
{
    public static void Run()
    {
        int n=0;
        void Check(bool v,string label){n++;if(!v)throw new Exception("Navigation: "+label);}
        void Reject(Action a,string label){bool rejected=false;try{a();}catch(InvalidOperationException){rejected=true;}Check(rejected,label);}
        var nav=new NavigationState<int>();
        Check(nav.Mode==ViewMode.Map&&nav.CanvasMode=="map"&&nav.CanNavigate&&nav.CanSave&&!nav.CanWalk,"initial map");
        Reject(()=>nav.StartRoute(new[]{1},out _),"no walking on map");
        Check(nav.TrySetMode(ViewMode.District)&&nav.CanWalk,"district");
        Check(!nav.StartRoute(Array.Empty<int>(),out _)&&!nav.IsWalking,"empty route is inert");
        Check(nav.StartRoute(new[]{1,2,3,4,5,6,7},out var first)&&first==1,"route starts");
        Check(nav.IsWalking&&!nav.CanSave&&!nav.CanNavigate&&!nav.CanWalk,"guards while walking");
        Check(!nav.TrySetMode(ViewMode.Map)&&nav.Mode==ViewMode.District,"navigation blocked while walking");
        Reject(()=>nav.BeginBattle(),"battle blocked during playback");
        Reject(()=>nav.StartRoute(new[]{8},out _),"cannot replace active route");
        Check(!nav.Advance(.02,out _),"substep");
        Check(nav.Advance(.02,out var p)&&p==1,"retained elapsed");
        Check(nav.Advance(.03,out p)&&p==2,"remainder carried");
        Check(nav.Advance(10,out p)&&p==6&&nav.IsWalking,"long frame capped");
        Check(nav.Advance(.035,out p)&&p==7&&!nav.IsWalking&&nav.CanSave,"finish route");
        Check(!nav.Advance(1,out _),"idle playback");
        nav.BeginBattle();Check(nav.CanvasMode=="battle"&&!nav.CanNavigate&&nav.CanSave,"battle mode");
        Check(!nav.TrySetMode(ViewMode.District),"battle navigation blocked");
        Reject(()=>nav.OnAction("walk",false),"action blocked in battle");
        nav.EndBattle();Check(nav.Mode==ViewMode.District&&nav.CanWalk,"return to district");
        nav.OnAction("travel",true);Check(nav.Mode==ViewMode.Map,"settlement changed");
        nav.OnAction("enter",false);Check(nav.Mode==ViewMode.District,"enter district");
        nav.OnAction("walk",true);Check(nav.Mode==ViewMode.Map,"location change overrides local action");
        nav.TrySetMode(ViewMode.District);
        IEnumerable<int> Broken(){yield return 1;throw new InvalidOperationException("invalid point");}
        Reject(()=>nav.StartRoute(Broken(),out _),"invalid route rejected");
        Check(!nav.IsWalking&&nav.CanWalk,"invalid route atomic");
        int CountAt(double dt){var q=new NavigationState<int>();q.TrySetMode(ViewMode.District);q.StartRoute(Enumerable.Range(1,100),out _);int end=0;for(int i=0;i<Math.Round(1/dt);i++)if(q.Advance(dt,out int last))end=last;return end;}
        Check(CountAt(1.0/30)==28&&CountAt(1.0/60)==28&&CountAt(1.0/144)==28,"one second at 30/60/144Hz");
        Console.WriteLine($"Navigation checks: {n} passed");
    }
}
