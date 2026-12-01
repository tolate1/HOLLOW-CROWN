using System;
using Jint;

namespace HollowCrown.Compatibility
{
    // One session owns its engine and authoritative v17 world. No CLR interop is enabled.
    // Only the bundled, repository-controlled script executes. Inputs are JSON data.
    public sealed class ChronicleSession
    {
        private readonly Engine engine;
        private readonly object gate=new object();
        public ChronicleSession(string trustedBundle)
        {
            if(string.IsNullOrWhiteSpace(trustedBundle))throw new ArgumentException("Missing kernel");
            engine=new Engine(o=>o.TimeoutInterval(TimeSpan.FromSeconds(120)));
            engine.Execute(trustedBundle);
        }
        public string Command(string method,string argsJson="[]")
        {
            lock(gate)
            {
                return engine.Invoke("hcCommand",method,argsJson).AsString();
            }
        }
        public string Generate(string seed)=>Command("generate","["+Quote(seed)+"]");
        public string Import(string snapshotJson)=>Command("import","["+Quote(snapshotJson)+"]");
        public string Snapshot()=>Command("snapshot");
        private static string Quote(string s)
        {
            var b=new System.Text.StringBuilder("\"");
            foreach(char c in s)
            {
                if(c=='"'||c=='\\')b.Append('\\').Append(c);
                else if(c<32||char.IsSurrogate(c))b.Append("\\u").Append(((int)c).ToString("x4"));
                else b.Append(c);
            }
            return b.Append('"').ToString();
        }
    }
}
