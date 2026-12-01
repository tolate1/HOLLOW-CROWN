using System;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Client
{
    // Immutable descriptors; a control receives a private copy of command arguments.
    public sealed class MenuAction
    {
        readonly JArray args;
        public string Label { get; }
        public string Method { get; }
        public string Reason { get; }
        public bool Enabled=>string.IsNullOrEmpty(Reason);
        internal MenuAction(JObject value)
        {
            Label=(string)value["label"];
            Method=(string)value["method"];
            if(string.IsNullOrWhiteSpace(Label)||string.IsNullOrWhiteSpace(Method))
                throw new ArgumentException("Invalid menu action");
            Reason=(string)value["reason"]??"";
            var a=value["args"];
            if(a!=null&&a.Type!=JTokenType.Null&&a is not JArray)
                throw new ArgumentException("Invalid menu arguments");
            args=a is JArray list?(JArray)list.DeepClone():new JArray();
        }
        public JArray CopyArguments()=>(JArray)args.DeepClone();
    }
    public sealed class MenuGroup
    {
        public string Name { get; }
        public IReadOnlyList<MenuAction> Actions { get; }
        internal MenuGroup(string name,JArray actions)
        {
            Name=name;
            Actions=Array.AsReadOnly(actions.Select(a=>new MenuAction(a as JObject??throw new ArgumentException("Invalid menu entry"))).ToArray());
        }
    }
    public sealed class MenuPresentation
    {
        public IReadOnlyList<MenuGroup> Groups { get; private set; }=Array.Empty<MenuGroup>();
        public int SelectedIndex { get; private set; }=-1;
        public string Summary { get; private set; }="";
        public long Revision { get; private set; }
        public MenuGroup Selected=>SelectedIndex>=0?Groups[SelectedIndex]:null;
        public void Replace(JObject value)
        {
            if(value==null||value["groups"] is not JObject groups||value["summary"] is not JArray summary)
                throw new ArgumentException("Invalid menu");
            // Fully project first. A malformed response must leave the previous presentation intact.
            var pending=groups.Properties().Select(p=>new MenuGroup(p.Name,p.Value as JArray??throw new ArgumentException("Invalid menu group"))).ToArray();
            string text=string.Join("\n",summary.Select(x=>(string)x));
            string previous=Selected?.Name;
            int index=Array.FindIndex(pending,g=>g.Name==previous);
            if(index<0&&pending.Length>0)index=0;
            Groups=Array.AsReadOnly(pending);Summary=text;SelectedIndex=index;Revision++;
        }
        public bool Select(int index)
        {
            if(index<0||index>=Groups.Count)return false;
            if(index!=SelectedIndex){SelectedIndex=index;Revision++;}
            return true;
        }
        public bool IsCurrent(long revision,MenuAction action)
        {
            return revision==Revision&&action!=null&&action.Enabled&&Selected!=null&&Selected.Actions.Contains(action);
        }
    }
}
