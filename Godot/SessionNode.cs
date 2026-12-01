using Godot;
using System;
using Newtonsoft.Json.Linq;
using HollowCrown.Client;
using HollowCrown.Compatibility;

public partial class SessionNode : Node
{
    [Signal] public delegate void StateChangedEventHandler(long revision);
    [Signal] public delegate void CommandRejectedEventHandler(string method,string reason);
    SessionState state;
    public void Initialize(string bundle)
    {
        if(state!=null)throw new InvalidOperationException("Session already initialized");
        var kernel=new ChronicleSession(bundle);
        state=new SessionState(kernel.Command);
    }
    public JObject ReadWorld()=>state.ReadWorld();
    JObject Dispatch(string method,Func<JObject> action)
    {
        long revision=state.Revision;
        JObject response;
        try{response=action();}
        catch(Exception e){EmitSignal(SignalName.CommandRejected,method,e.Message);throw;}
        if(state.Revision!=revision)EmitSignal(SignalName.StateChanged,state.Revision);
        return response;
    }
    public JObject Execute(string method,JArray args=null)=>Dispatch(method,()=>state.Execute(method,args));
    public void Save(string path)=>state.Save(path);
    public JObject Load(string path)=>Dispatch("load",()=>state.Load(path));
}
