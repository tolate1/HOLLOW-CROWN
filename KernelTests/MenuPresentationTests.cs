using System;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;

public static class MenuPresentationTests
{
    static JObject Action(string label,string method,string reason="",int value=1)
        =>new JObject{["label"]=label,["method"]=method,["reason"]=reason,["args"]=new JArray(value)};
    static JObject Menu()=>new JObject{
        ["summary"]=new JArray("one","two"),
        ["groups"]=new JObject{
            ["A"]=new JArray(Action("Walk","walk"),Action("Locked","trade","No skill")),
            ["B"]=new JArray(Action("Rest","rest"))
        }
    };
    public static void Run()
    {
        int n=0;
        void Check(bool v,string label){n++;if(!v)throw new Exception("Menu: "+label);}
        var menu=new MenuPresentation();
        Check(menu.Selected==null&&menu.SelectedIndex==-1&&menu.Revision==0,"empty initial");
        var source=Menu();menu.Replace(source);
        Check(menu.Summary=="one\ntwo"&&menu.Groups.Count==2&&menu.Selected.Name=="A","initial projection");
        var first=menu.Selected.Actions[0];var rev=menu.Revision;
        Check(menu.IsCurrent(rev,first),"valid action");
        Check(!menu.IsCurrent(rev,menu.Selected.Actions[1]),"locked action rejected");
        source["groups"]["A"][0]["args"][0]=99;
        var copy=first.CopyArguments();copy[0]=42;
        Check((int)first.CopyArguments()[0]==1,"arguments isolated from source and callers");
        Check(menu.Select(0)&&menu.Revision==rev,"same selection stable");
        Check(!menu.Select(-1)&&!menu.Select(2)&&menu.Revision==rev,"invalid index inert");
        Check(menu.Select(1)&&menu.Selected.Name=="B"&&!menu.IsCurrent(rev,first),"switch invalidates");
        var old=menu.Selected.Actions[0];var oldRev=menu.Revision;
        var reorder=Menu();reorder["groups"]=new JObject{["B"]=new JArray(Action("Rest","rest")),["A"]=new JArray(Action("Walk","walk"))};
        menu.Replace(reorder);
        Check(menu.SelectedIndex==0&&menu.Selected.Name=="B","selection retained by name");
        Check(!menu.IsCurrent(oldRev,old)&&!menu.IsCurrent(menu.Revision,old),"old descriptor rejected");
        var before=menu.Revision;var bad=Menu();bad["groups"]["A"][0]["method"]="";
        bool rejected=false;try{menu.Replace(bad);}catch(ArgumentException){rejected=true;}
        Check(rejected&&menu.Revision==before&&menu.Selected.Name=="B","malformed replacement atomic");
        var only=Menu();((JObject)only["groups"]).Remove("B");menu.Replace(only);
        Check(menu.Selected.Name=="A"&&menu.SelectedIndex==0,"removed group fallback");
        menu.Replace(new JObject{["summary"]=new JArray(),["groups"]=new JObject()});
        Check(menu.Groups.Count==0&&menu.Selected==null&&menu.SelectedIndex==-1,"empty result clears selection");
        Check(!menu.IsCurrent(menu.Revision,null),"null descriptor rejected");
        Console.WriteLine($"Menu presentation checks: {n} passed");
    }
}
