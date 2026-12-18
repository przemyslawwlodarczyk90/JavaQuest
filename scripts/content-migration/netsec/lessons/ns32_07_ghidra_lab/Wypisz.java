// Skrypt Ghidry (tryb headless): funkcje programu, wywołania, dekompilacja i bajty danych.
import ghidra.app.decompiler.DecompInterface;
import ghidra.app.script.GhidraScript;
import ghidra.program.model.address.Address;
import ghidra.program.model.listing.Function;
import ghidra.program.model.listing.Instruction;
import ghidra.program.model.symbol.Reference;

public class Wypisz extends GhidraScript {
    @Override
    public void run() throws Exception {
        var w = new StringBuilder();
        var d = new DecompInterface();
        d.openProgram(currentProgram);
        w.append("@@INFO " + currentProgram.getLanguageID() + " " + currentProgram.getFunctionManager().getFunctionCount()).append('\n');
        for (Function f : currentProgram.getFunctionManager().getFunctions(true)) {
            if (f.isExternal() || f.isThunk()) continue;
            var wyw = new StringBuilder();
            for (Function g : f.getCalledFunctions(monitor)) wyw.append(g.getName()).append(' ');
            int n = 0;
            var asm = new StringBuilder();
            for (Instruction i : currentProgram.getListing().getInstructions(f.getBody(), true)) {
                n++;
                asm.append("@@ASM ").append(f.getEntryPoint()).append(' ').append(i).append('\n');
                for (Reference r : i.getReferencesFrom()) {
                    Address a = r.getToAddress();
                    var b = currentProgram.getMemory().getBlock(a);
                    if (b != null && b.getName().equals(".rodata")) {
                        byte[] t = new byte[(int) Math.min(64, b.getEnd().subtract(a) + 1)];
                        b.getBytes(a, t);
                        w.append("@@DANE " + f.getEntryPoint() + " " + a + " " + java.util.HexFormat.of().formatHex(t)).append('\n');
                    }
                }
            }
            w.append("@@FUN " + f.getEntryPoint() + " " + f.getName() + " " + n + " " + wyw.toString().trim()).append('\n');
            w.append(asm);
            var c = d.decompileFunction(f, 30, monitor);
            if (c.decompileCompleted()) for (String s : c.getDecompiledFunction().getC().split("\n")) w.append("@@C " + f.getEntryPoint() + " " + s + "\n");
        }
        java.nio.file.Files.writeString(java.nio.file.Path.of(getScriptArgs()[0]), w);
    }
}
