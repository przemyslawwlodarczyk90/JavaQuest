-- Lab 26/02 — normalizacja do Elastic Common Schema i wzbogacenie (Fluent Bit, filtr Lua)
-- wejście: rekord po parserze (pola zależne od źródła), wyjście: rekord ECS

-- „baza” wzbogacania: właściciele zasobów i znane sieci (w praktyce CMDB / IPAM / GeoIP)
local WLASCICIELE = { ["web-01"] = "zespol-sklep", ["bastion-01"] = "zespol-platforma", ["sklep"] = "zespol-sklep" }
local SIECI = {
  { prefix = "10.24.",      strefa = "wewnetrzna", kraj = "PL" },
  { prefix = "203.0.113.",  strefa = "internet",   kraj = "XX-TEST-NET-3" },
  { prefix = "198.51.100.", strefa = "internet",   kraj = "XX-TEST-NET-2" },
}

local function strefa(ip)
  if ip == nil then return nil end
  for _, s in ipairs(SIECI) do
    if string.sub(ip, 1, #s.prefix) == s.prefix then return s end
  end
  return { strefa = "nieznana", kraj = "?" }
end

-- drugie maskowanie (pierwsze jest w aplikacji — 26/01): e-maile i ciągi 11 cyfr (PESEL)
local function maskuj(s)
  if type(s) ~= "string" then return s end
  s = string.gsub(s, "([%w%._%+%-])[%w%._%+%-]*@([%w%-]+%.[%w%.]+)", "%1***@%2")
  s = string.gsub(s, "%f[%d]%d%d%d%d%d%d%d%d%d%d%d%f[%D]", "[PESEL]")
  return s
end

local function teraz()
  return os.date("!%Y-%m-%dT%H:%M:%SZ")
end

function do_ecs(tag, ts, r)
  local o = { event = {}, ecs = { version = "8.11" } }
  if tag == "nginx" then
    local ip = r["xff"]
    if ip == nil or ip == "-" or ip == "" then ip = r["remote"] end
    local code = tonumber(r["code"])
    o.source = { ip = ip }
    o.http = { request = { method = r["method"] }, response = { status_code = code, body = { bytes = tonumber(r["size"]) } } }
    o.url = { original = maskuj(r["path"]) }
    o.user_agent = { original = r["agent"] }
    o.host = { name = "web-01" }
    o.event.dataset = "nginx.access"
    o.event.category = { "web" }
    o.event.outcome = (code ~= nil and code < 400) and "success" or "failure"
    o.message = maskuj(r["method"] .. " " .. (r["path"] or "") .. " " .. (r["code"] or ""))
  elseif tag == "auth" then
    local m = r["message"] or ""
    o.host = { name = r["host"] }
    o.process = { name = r["ident"], pid = tonumber(r["pid"]) }
    o.event.dataset = "system.auth"
    o.event.category = { "authentication" }
    o.message = m
    local u, ip = string.match(m, "^Failed password for invalid user (%S+) from (%S+) port")
    if u == nil then u, ip = string.match(m, "^Failed password for (%S+) from (%S+) port") end
    if u ~= nil then
      o.event.action, o.event.outcome = "ssh_login", "failure"
    else
      u, ip = string.match(m, "^Accepted %S+ for (%S+) from (%S+) port")
      if u ~= nil then o.event.action, o.event.outcome = "ssh_login", "success" end
    end
    if u ~= nil then o.user = { name = u }; o.source = { ip = ip } end
  elseif tag == "sklep" then
    -- rekord jest już w ECS (Spring Boot) — zachowujemy pola, dokładamy dataset i maskowanie
    for k, v in pairs(r) do o[k] = v end
    o.event = o.event or {}
    o.event.dataset = "sklep.app"
    o.message = maskuj(r["message"])
    o.host = { name = "sklep" }
  end
  -- wzbogacenie: strefa sieciowa i właściciel zasobu
  if o.source ~= nil and o.source.ip ~= nil then
    local s = strefa(o.source.ip)
    o.source.geo = { country_iso_code = s.kraj }
    o.labels = { strefa_zrodla = s.strefa }
  end
  if o.host ~= nil and o.host.name ~= nil then
    o.labels = o.labels or {}
    o.labels.wlasciciel = WLASCICIELE[o.host.name] or "nieznany"
  end
  o.event.ingested = teraz()
  return 2, ts, o
end
