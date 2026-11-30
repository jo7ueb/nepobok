-- SPDX-License-Identifier: GPL-3.0-or-later
-- Each request is a separate document; reference definitions and metadata
-- cannot leak between articles. No shell commands or document execution.
for line in io.lines() do
  local ok, result = pcall(function()
    local request = pandoc.json.decode(line, false)
    local doc = pandoc.read(request.value, request.reader)
    local options = request.no_wrap and {wrap_text = "none"} or {}
    return pandoc.write(doc, request.writer, pandoc.WriterOptions(options))
  end)
  local response = ok and {result = result} or {error = tostring(result)}
  io.stdout:write(pandoc.json.encode(response), "\n")
  io.stdout:flush()
end
