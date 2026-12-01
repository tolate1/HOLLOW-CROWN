using System;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace HollowCrown.Client
{
    // Single UI-thread session owner. Kernel remains authoritative; presentation receives copies.
    public sealed class SessionState
    {
        readonly Func<string,string,string> command;
        JObject snapshot;
        public long Revision { get; private set; }
        public bool BattleActive { get; private set; }
        public SessionState(Func<string,string,string> command)
        {
            this.command=command??throw new ArgumentNullException(nameof(command));
        }
        public JObject ReadWorld()=>snapshot==null?throw new InvalidOperationException("Хроника не загружена"):(JObject)snapshot.DeepClone();
        public JObject Execute(string method,JArray args=null)
        {
            if(string.IsNullOrWhiteSpace(method))throw new ArgumentException("Missing command");
            var r=JObject.Parse(command(method,(args??new JArray()).ToString(Formatting.None)));
            if((bool?)r["ok"]!=true)throw new InvalidOperationException((string)r["error"]??"Команда отклонена");
            if(r["world"] is JObject w)
            {
                snapshot=(JObject)w.DeepClone();
                Revision++;
            }
            if(method=="battleStart")BattleActive=true;
            if((bool?)r["finished"]==true||(bool?)r["paused"]==true)BattleActive=false;
            return r;
        }
        public void Save(string path)
        {
            if(BattleActive)throw new InvalidOperationException("Сначала сохраните контрольную точку боя");
            SaveStore.Write(path,ReadWorld().ToString(Formatting.None));
        }
        public JObject Load(string path)
        {
            if(BattleActive)throw new InvalidOperationException("Сначала завершите бой");
            return Execute("upgradeFamilies",new JArray(SaveStore.Read(path)));
        }
    }
}
