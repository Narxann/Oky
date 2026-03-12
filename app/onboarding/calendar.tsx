import { View, Text } from "react-native";
import { Calendar } from "react-native-calendars";

export default function CalendarScreen(){
  return(
    <View style={{flex:1}}>
      <Calendar
        onDayPress={(day)=>console.log(day)}
      />
    </View>
  )
}