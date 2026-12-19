package lab;

import java.time.Duration;
import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.Topology;
import org.apache.kafka.streams.kstream.Consumed;
import org.apache.kafka.streams.kstream.KGroupedStream;
import org.apache.kafka.streams.kstream.KTable;
import org.apache.kafka.streams.kstream.Materialized;
import org.apache.kafka.streams.kstream.Produced;
import org.apache.kafka.streams.kstream.SlidingWindows;
import org.apache.kafka.streams.kstream.TimeWindows;
import org.apache.kafka.streams.kstream.Windowed;
import org.apache.kafka.streams.state.Stores;

/** 5 nieudanych logowań z jednego adresu w ciągu minuty. Klucz rekordu to adres IP. */
public final class Wykrywanie {
    static final Duration MINUTA = Duration.ofMinutes(1), SPOZNIENIE = Duration.ofSeconds(10);

    static Topology topologia(boolean przesuwne) {
        var b = new StreamsBuilder();
        KGroupedStream<String, String> bledy = b.stream("logowania", Consumed.with(Serdes.String(), Serdes.String()))
            .filter((ip, wynik) -> "BLAD".equals(wynik)).groupByKey();
        var stan = Materialized.<String, Long>as(Stores.inMemoryWindowStore("bledy", Duration.ofMinutes(5), MINUTA, false))
            .withKeySerde(Serdes.String()).withValueSerde(Serdes.Long());
        KTable<Windowed<String>, Long> ile = przesuwne
            ? bledy.windowedBy(SlidingWindows.ofTimeDifferenceAndGrace(MINUTA, SPOZNIENIE)).count(stan)
            : bledy.windowedBy(TimeWindows.ofSizeAndGrace(MINUTA, SPOZNIENIE)).count(stan);
        ile.toStream().filter((okno, n) -> n != null && n == 5).map((okno, n) -> org.apache.kafka.streams.KeyValue.pair(okno.key(), n))
            .to("wykryte", Produced.with(Serdes.String(), Serdes.Long()));
        return b.build();
    }
}
